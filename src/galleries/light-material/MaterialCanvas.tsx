import { useEffect, useRef, useState } from 'react';
import type { MaterialId } from './materialData';
import {
  bindFullscreenQuad,
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  syncCanvasSize,
} from './webglUtils';

const MATERIAL_INDEX: Record<MaterialId, number> = {
  obsidian: 0,
  crystal: 1,
  ceramic: 2,
  metal: 3,
  plastic: 4,
};

const MATERIAL_FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uLightPos;
uniform float uMaterial;
uniform float uTheme; // 0.0 = dark gallery, 1.0 = white wall gallery

const float FLOOR_Y = -0.86;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

// Sculpture: floating precision sphere cradled by a tilted architectural torus ring
vec2 mapScene(vec3 p) {
  float floorD = p.y - FLOOR_Y;

  // Gently breathing sculpture elevation
  float hover = sin(uTime * 0.7) * 0.018;
  vec3 sp = p - vec3(0.0, 0.06 + hover, 0.0);

  float sphereD = sdSphere(sp, 0.56);

  vec3 rp = sp;
  rp.yz = rot(0.46) * rp.yz;
  rp.xy = rot(-0.28) * rp.xy;
  float ringD = sdTorus(rp, vec2(0.96, 0.088));

  float sculpD = min(sphereD, ringD);

  if (sculpD < floorD) {
    return vec2(sculpD, 2.0);
  }
  return vec2(floorD, 1.0);
}

float mapSculptureOnly(vec3 p) {
  float hover = sin(uTime * 0.7) * 0.018;
  vec3 sp = p - vec3(0.0, 0.06 + hover, 0.0);
  float sphereD = sdSphere(sp, 0.56);
  vec3 rp = sp;
  rp.yz = rot(0.46) * rp.yz;
  rp.xy = rot(-0.28) * rp.xy;
  float ringD = sdTorus(rp, vec2(0.96, 0.088));
  return min(sphereD, ringD);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0012, -0.0012);
  return normalize(
    e.xyy * mapScene(p + e.xyy).x +
    e.yyx * mapScene(p + e.yyx).x +
    e.yxy * mapScene(p + e.yxy).x +
    e.xxx * mapScene(p + e.xxx).x
  );
}

float calcSoftShadow(vec3 ro, vec3 rd, float mint, float maxt, float k) {
  float res = 1.0;
  float t = mint;
  for (int i = 0; i < 36; i++) {
    float h = mapSculptureOnly(ro + rd * t);
    res = min(res, k * h / t);
    t += clamp(h, 0.02, 0.22);
    if (res < 0.005 || t > maxt) break;
  }
  return clamp(res, 0.0, 1.0);
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.03 + 0.11 * float(i);
    float d = mapScene(pos + h * nor).x;
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}

// Studio environment backdrop (also sampled for reflections & crystal refraction)
vec3 sampleStudioEnv(vec3 rd, bool withCrystalStrip) {
  vec3 darkBg = mix(vec3(0.004, 0.0045, 0.006), vec3(0.016, 0.018, 0.024), smoothstep(-0.35, 0.65, rd.y));
  vec3 lightBg = mix(vec3(0.74, 0.72, 0.68), vec3(0.92, 0.91, 0.88), smoothstep(-0.35, 0.65, rd.y));
  vec3 col = mix(darkBg, lightBg, uTheme);

  // Subtle architectural overhead softbox strip for realistic specular reflections
  float softbox = smoothstep(0.68, 0.96, rd.y) * smoothstep(0.55, 0.0, abs(rd.x));
  col += mix(vec3(0.24, 0.25, 0.29), vec3(0.32, 0.31, 0.29), uTheme) * softbox;

  // Architectural luminous gallery strips behind crystal so optical bending is unmistakably visible
  if (withCrystalStrip) {
    float vBar1 = exp(-pow((rd.x + 0.16) * 11.0, 2.0)) * smoothstep(-0.32, 0.48, rd.y);
    float vBar2 = exp(-pow((rd.x - 0.18) * 13.0, 2.0)) * smoothstep(-0.32, 0.48, rd.y);
    float hLine = exp(-pow((rd.y - 0.02) * 26.0, 2.0)) * smoothstep(0.75, 0.0, abs(rd.x));
    vec3 warmRibbon = mix(vec3(1.15, 0.78, 0.42), vec3(0.72, 0.38, 0.14), uTheme);
    vec3 coolRibbon = mix(vec3(0.62, 0.74, 0.95), vec3(0.24, 0.36, 0.54), uTheme);
    col += warmRibbon * (vBar1 * 0.72 + hLine * 0.38) + coolRibbon * (vBar2 * 0.46);
  }

  return col;
}

// Trace secondary refracted ray behind crystal so background torus & luminous strips visibly bend inside glass
vec3 traceCrystalInterior(vec3 p, vec3 refrDir, vec3 lightPos) {
  vec3 env = sampleStudioEnv(refrDir, true);
  // Step through interior to exit and detect rear geometry (ring/sphere behind glass)
  float tIn = 0.22;
  float minRear = 10.0;
  for (int i = 0; i < 24; i++) {
    vec3 q = p + refrDir * tIn;
    float d = mapSculptureOnly(q);
    if (tIn > 0.38 && d > 0.0) {
      minRear = min(minRear, d);
    }
    if (tIn > 0.55 && d < 0.02) {
      // Hit rear ring or back internal wall -> subtle translucent glass silhouette
      return mix(env, mix(vec3(0.22, 0.25, 0.30), vec3(0.55, 0.54, 0.51), uTheme), 0.52);
    }
    tIn += 0.11;
  }
  // Soft luminous edge from refracted light orb
  vec3 toOrb = normalize(lightPos - p);
  float orbThrough = pow(max(dot(refrDir, toOrb), 0.0), 10.0);
  env += vec3(1.0, 0.88, 0.68) * orbThrough * 0.85;
  return env;
}

float ggxDistribution(float ndoth, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndoth * ndoth) * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159 * d * d, 0.0001);
}

vec3 shadeSculpture(vec3 p, vec3 n, vec3 v, vec3 rd) {
  vec3 toL = uLightPos - p;
  float lDist = length(toL);
  vec3 l = toL / max(lDist, 0.0001);
  vec3 h = normalize(l + v);

  float ndotl = max(dot(n, l), 0.0);
  float ndotv = max(dot(n, v), 0.001);
  float ndoth = max(dot(n, h), 0.0);
  float vdotl = max(dot(-v, l), 0.0);

  float atten = 3.4 / (0.65 + 0.36 * lDist * lDist);
  float sh = calcSoftShadow(p + n * 0.012, l, 0.03, lDist, 8.0);
  float ao = calcAO(p, n);
  vec3 reflDir = reflect(rd, n);

  vec3 lightCol = vec3(1.0, 0.94, 0.86) * atten;
  int mat = int(uMaterial + 0.5);

  // 0 · OBSIDIAN (Deep volcanic glass, razor Fresnel rim, low roughness)
  if (mat == 0) {
    vec3 albedo = vec3(0.016, 0.018, 0.024);
    float rough = 0.095;
    float fresnel = 0.055 + 0.945 * pow(1.0 - ndotv, 4.4);
    float spec = ggxDistribution(ndoth, rough) * 0.24 * ndotl;

    vec3 envRefl = sampleStudioEnv(reflDir, false) * (1.25 - uTheme * 0.35);
    vec3 coolRim = vec3(0.45, 0.52, 0.65) * pow(1.0 - ndotv, 4.8) * 0.38;
    vec3 warmRim = vec3(1.0, 0.82, 0.58) * pow(1.0 - ndotv, 3.6) * (0.25 + 0.75 * sh) * atten * 0.55;

    vec3 col = albedo * (0.15 + ndotl * sh * lightCol);
    col += lightCol * spec * sh * (0.45 + 0.9 * fresnel);
    col += envRefl * fresnel * ao * 0.95;
    col += (coolRim + warmRim) * ao;
    return col;
  }

  // 1 · FROSTED OPTICAL CRYSTAL (True bent refraction, chromatic dispersion, internal caustics)
  if (mat == 1) {
    float fresnel = 0.05 + 0.95 * pow(1.0 - ndotv, 3.4);
    // Chromatic Snell refraction through curved optical glass
    vec3 refrR = refract(rd, n, 1.0 / 1.44);
    vec3 refrG = refract(rd, n, 1.0 / 1.50);
    vec3 refrB = refract(rd, n, 1.0 / 1.57);

    float grain = (hash21(p.xy * 110.0 + p.z * 41.0) - 0.5) * 0.032;
    vec3 bgR = traceCrystalInterior(p, normalize(refrR + vec3(grain)), uLightPos);
    vec3 bgG = traceCrystalInterior(p, normalize(refrG + vec3(-grain)), uLightPos);
    vec3 bgB = traceCrystalInterior(p, normalize(refrB + vec3(grain * 0.5)), uLightPos);
    vec3 transmitted = vec3(bgR.r, bgG.g, bgB.b);

    // Subtle frosted silk sheen without turning opaque
    vec3 frostTint = mix(vec3(0.08, 0.10, 0.13), vec3(0.86, 0.85, 0.82), uTheme);
    vec3 body = mix(transmitted, frostTint, 0.16);

    float sss = pow(clamp(dot(v, -l + n * 0.45), 0.0, 1.0), 2.5) * atten;
    body += vec3(1.0, 0.84, 0.60) * sss * 0.75;

    // Crisp outer glass Fresnel + dual-lobe specular catchlight
    float specSharp = ggxDistribution(ndoth, 0.09) * 0.24;
    float specFrost = ggxDistribution(ndoth, 0.30) * 0.22;
    vec3 envRefl = sampleStudioEnv(reflDir, true);

    vec3 col = mix(body, envRefl * 1.35, fresnel * 0.68);
    col += lightCol * (specSharp + specFrost) * ndotl * sh;
    col += vec3(0.95, 0.90, 0.84) * pow(1.0 - ndotv, 3.6) * (0.42 - uTheme * 0.18);
    return col * (0.78 + 0.22 * ao);
  }

  // 2 · MATTE CERAMIC / TRAVERTINE (Oren-Nayar soft wrap, fine mineral grain, zero glare)
  if (mat == 2) {
    float grain = (hash21(floor(p.xy * 140.0 + p.z * 90.0)) - 0.5) * 0.028;
    vec3 albedo = vec3(0.79, 0.76, 0.70) + grain;

    // Oren-Nayar rough diffuse approximation
    float rough2 = 0.88 * 0.88;
    float A = 1.0 - 0.5 * (rough2 / (rough2 + 0.33));
    float B = 0.45 * (rough2 / (rough2 + 0.09));
    float ldotv = dot(l, v);
    float s = ldotv - ndotl * ndotv;
    float t = mix(1.0, max(ndotl, ndotv), step(0.0, s));
    float orenNayar = ndotl * (A + B * max(0.0, s) / max(t, 0.001));

    // Soft wrap fill & floor bounce
    vec3 ambientSky = mix(vec3(0.09, 0.095, 0.11), vec3(0.42, 0.41, 0.39), uTheme);
    vec3 floorBounce = vec3(0.18, 0.16, 0.14) * max(-n.y, 0.0) * (0.5 + 0.5 * uTheme);
    float velvetSpec = ggxDistribution(ndoth, 0.78) * 0.03 * ndotl;

    vec3 col = albedo * (ambientSky * ao + floorBounce * ao + lightCol * orenNayar * sh * 0.92);
    col += lightCol * velvetSpec * sh;
    return col;
  }

  // 3 · ANODIZED BRUSHED METAL (Anisotropic stretched specular + fine radial grain)
  if (mat == 3) {
    // Compute tangent along azimuthal lathe brush direction
    vec3 upRef = abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, n));
    vec3 B = cross(n, T);

    float brushPattern = sin(dot(p, vec3(0.0, 185.0, 35.0)) + atan(p.z, p.x) * 6.0) * 0.5 + 0.5;
    vec3 baseMetal = vec3(0.75, 0.77, 0.80) * (0.94 + 0.08 * brushPattern);

    // Anisotropic Ward-like stretched highlight perpendicular to brush grain
    float hdotT = dot(h, T);
    float hdotB = dot(h, B);
    float ax = 0.42; // stretched wide along tangent
    float ay = 0.09; // tight perpendicular to brush
    float anisoExp = -((hdotT * hdotT) / (ax * ax) + (hdotB * hdotB) / (ay * ay)) / max(ndoth * ndoth, 0.02);
    float anisoSpec = exp(clamp(anisoExp, -30.0, 0.0)) * 0.72 * ndotl;

    float fresnel = 0.65 + 0.35 * pow(1.0 - ndotv, 4.0);
    vec3 envRefl = sampleStudioEnv(normalize(reflDir + T * (brushPattern - 0.5) * 0.06), false);

    // Simulated curved studio reflection bands for machined metal look
    float band = smoothstep(-0.15, 0.5, reflDir.y) * 0.42 + smoothstep(0.55, 0.9, reflDir.y) * 0.55;
    vec3 metalEnv = mix(envRefl, vec3(0.86, 0.88, 0.92), band * 0.55);

    vec3 col = baseMetal * (0.14 * ao + metalEnv * fresnel * (0.72 + 0.15 * uTheme));
    col += baseMetal * lightCol * (ndotl * 0.22 + anisoSpec * 1.35) * sh;
    return col;
  }

  // 4 · ANTI-PATTERN: CHEAP PLASTIC (Harsh white Blinn-Phong blob, oversaturated blue, flat shadow)
  vec3 cheapBlue = vec3(0.14, 0.44, 0.98);
  float cheapSpec = pow(ndoth, 22.0) * 1.15 * step(0.0, ndotl);
  float flatShadow = mix(0.62, 1.0, sh);
  vec3 col = cheapBlue * (0.48 + 0.62 * ndotl * flatShadow * atten * 0.72);
  col += vec3(1.0) * cheapSpec * flatShadow; // harsh untinted white plastic glare
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  // Gallery camera
  vec3 ro = vec3(0.0, 0.42, 3.65);
  vec3 ta = vec3(0.0, -0.06, 0.0);
  vec3 cw = normalize(ta - ro);
  vec3 cu = normalize(cross(cw, vec3(0.0, 1.0, 0.0)));
  vec3 cv = cross(cu, cw);
  vec3 rd = normalize(uv.x * cu + uv.y * cv + 1.85 * cw);

  bool isCrystal = int(uMaterial + 0.5) == 1;
  vec3 col = sampleStudioEnv(rd, isCrystal);

  // Raymarch
  float t = 0.0;
  float hitId = 0.0;
  for (int i = 0; i < 84; i++) {
    vec3 p = ro + rd * t;
    vec2 res = mapScene(p);
    if (res.x < 0.0012) {
      hitId = res.y;
      break;
    }
    t += res.x;
    if (t > 16.0) break;
  }

  if (hitId > 1.5) {
    // Hit sculpture
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    col = shadeSculpture(p, n, -rd, rd);
  } else if (hitId > 0.5) {
    // Hit seamless infinite gallery floor
    vec3 p = ro + rd * t;
    vec3 n = vec3(0.0, 1.0, 0.0);
    vec3 toL = uLightPos - p;
    float lDist = length(toL);
    vec3 l = toL / max(lDist, 0.0001);

    float atten = 2.6 / (0.9 + 0.38 * lDist * lDist);
    float ndotl = max(dot(n, l), 0.0);
    float sh = calcSoftShadow(p + n * 0.01, l, 0.04, lDist, isCrystal ? 4.5 : 7.5);
    float ao = calcAO(p, n);

    vec3 floorDark = vec3(0.008, 0.009, 0.012);
    vec3 floorLight = vec3(0.84, 0.83, 0.80);
    vec3 floorBase = mix(floorDark, floorLight, uTheme);

    // Crystal casts a soft warm luminous caustic pool inside its shadow
    float shadowMask = isCrystal ? mix(0.45, 1.0, sh) : mix(0.14 + uTheme * 0.28, 1.0, sh);
    vec3 floorCol = floorBase * (0.42 + 0.65 * ndotl * atten * shadowMask) * (0.65 + 0.35 * ao);

    if (isCrystal) {
      float caustic = (1.0 - sh) * exp(-length(p.xz) * 1.1) * atten * 0.35;
      floorCol += vec3(1.0, 0.84, 0.58) * caustic;
    }

    // Distance fade into gallery backdrop
    float fog = 1.0 - exp(-0.022 * t * t);
    col = mix(floorCol, sampleStudioEnv(rd, isCrystal), clamp(fog, 0.0, 1.0));
  }

  // Render the suspended physical light orb in 3D space (in front of occluded depth)
  vec3 roToL = uLightPos - ro;
  float proj = dot(roToL, rd);
  if (proj > 0.0 && (hitId < 0.5 || proj < t)) {
    vec3 closest = ro + rd * proj;
    float dOrb = length(closest - uLightPos);
    float core = smoothstep(0.055, 0.018, dOrb);
    float halo = exp(-dOrb * 9.5) * (0.52 - uTheme * 0.22);
    vec3 orbCol = mix(vec3(1.0, 0.91, 0.76), vec3(0.92, 0.58, 0.22), uTheme * 0.45);
    col += orbCol * halo + vec3(1.0, 0.98, 0.94) * core;
  }

  // Subtle ACES-inspired filmic tone mapping + gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  gl_FragColor = vec4(col, 1.0);
}
`;

interface MaterialCanvasProps {
  material: MaterialId;
  theme: 'dark' | 'light';
}

export function MaterialCanvas({ material, theme }: MaterialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef({
    materialIdx: MATERIAL_INDEX[material],
    targetTheme: theme === 'light' ? 1 : 0,
    currentTheme: theme === 'light' ? 1 : 0,
    userControlled: false,
    dragging: false,
    targetLight: [1.35, 1.35, 1.45] as [number, number, number],
    currentLight: [1.35, 1.35, 1.45] as [number, number, number],
  });

  useEffect(() => {
    stateRef.current.materialIdx = MATERIAL_INDEX[material];
  }, [material]);

  useEffect(() => {
    stateRef.current.targetTheme = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    const program = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, MATERIAL_FRAGMENT_SHADER);
    if (!program) {
      setWebglUnsupported(true);
      return;
    }

    gl.useProgram(program);
    const quad = bindFullscreenQuad(gl, program);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uLightPos = gl.getUniformLocation(program, 'uLightPos');
    const uMaterial = gl.getUniformLocation(program, 'uMaterial');
    const uTheme = gl.getUniformLocation(program, 'uTheme');

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const elapsed = (now - start) / 1000;
      const [w, h] = syncCanvasSize(canvas);
      gl.viewport(0, 0, w, h);

      const st = stateRef.current;
      st.currentTheme += (st.targetTheme - st.currentTheme) * 0.1;

      if (!st.userControlled) {
        // Meditative autonomous light orbit until pointer interacts
        st.targetLight = [
          Math.cos(elapsed * 0.48) * 1.65,
          1.15 + Math.sin(elapsed * 0.96) * 0.42,
          1.35 + Math.sin(elapsed * 0.48) * 0.45,
        ];
      }

      st.currentLight[0] += (st.targetLight[0] - st.currentLight[0]) * 0.12;
      st.currentLight[1] += (st.targetLight[1] - st.currentLight[1]) * 0.12;
      st.currentLight[2] += (st.targetLight[2] - st.currentLight[2]) * 0.12;

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, elapsed);
      gl.uniform3f(uLightPos, st.currentLight[0], st.currentLight[1], st.currentLight[2]);
      gl.uniform1f(uMaterial, st.materialIdx);
      gl.uniform1f(uTheme, st.currentTheme);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    };
  }, []);

  const updateLightFromClient = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2;

    const lx = Math.max(-2.3, Math.min(2.3, nx * 2.5));
    const ly = Math.max(0.05, Math.min(2.25, ny * 1.15 + 1.0));
    const lz = 1.65 - Math.abs(nx) * 0.45;

    stateRef.current.userControlled = true;
    stateRef.current.targetLight = [lx, ly, lz];
  };

  if (webglUnsupported) {
    return (
      <div className="lm-fallback">
        当前浏览器未启用 WebGL 硬件渲染，无法运行实时物理着色器。
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={isDragging}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        stateRef.current.dragging = true;
        setIsDragging(true);
        updateLightFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.dragging) return;
        updateLightFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        stateRef.current.dragging = false;
        setIsDragging(false);
      }}
      onPointerCancel={() => {
        stateRef.current.dragging = false;
        setIsDragging(false);
      }}
      onDoubleClick={() => {
        stateRef.current.userControlled = false;
      }}
    />
  );
}
