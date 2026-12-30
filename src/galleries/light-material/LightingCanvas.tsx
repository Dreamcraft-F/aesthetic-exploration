import { useEffect, useRef, useState } from 'react';
import { LIGHTING_MOODS, type LightingMoodId } from './materialData';
import {
  bindFullscreenQuad,
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  syncCanvasSize,
} from './webglUtils';

const LIGHTING_FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uRes;
uniform float uYaw;
uniform vec3 uKeyPos;
uniform vec3 uKeyColor;
uniform float uKeyIntensity;
uniform float uAmbient;
uniform float uRimIntensity;
uniform float uShadowStrength;
uniform float uSpotTightness;
uniform float uTheme;

const float FLOOR_Y = -0.86;
const float WALL_Z = -2.05;

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdCylinderZ(vec3 p, float r) {
  return length(p.xy) - r;
}

// Neutral architectural stone composition: monolith with carved oculus + grounded sphere
float mapSculpture(vec3 p) {
  // Tall rounded monolith slightly left of center
  vec3 mp = p - vec3(-0.34, 0.06, -0.18);
  float monolith = sdRoundBox(mp, vec3(0.46, 0.88, 0.14), 0.045);

  // Carved circular oculus piercing through the monolith
  float oculus = sdCylinderZ(mp - vec3(0.0, 0.24, 0.0), 0.26);
  float arch = max(monolith, -oculus);

  // Quiet grounding stone sphere resting cleanly on the floor
  float orb = sdSphere(p - vec3(0.62, FLOOR_Y + 0.43, 0.24), 0.43);

  return min(arch, orb);
}

vec2 mapScene(vec3 p) {
  float sculp = mapSculpture(p);
  float floorD = p.y - FLOOR_Y;
  float wallD = p.z - WALL_Z;
  float room = min(floorD, wallD);

  if (sculp < room) {
    return vec2(sculp, 2.0);
  }
  return vec2(room, 1.0);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0014, -0.0014);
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
  for (int i = 0; i < 42; i++) {
    float h = mapSculpture(ro + rd * t);
    res = min(res, k * h / t);
    t += clamp(h, 0.018, 0.22);
    if (res < 0.004 || t > maxt) break;
  }
  return clamp(res, 0.0, 1.0);
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.03 + 0.13 * float(i);
    float d = mapScene(pos + h * nor).x;
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.4 * occ, 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  // Gently orbitable architectural camera
  float camDist = 3.65;
  vec3 ro = vec3(sin(uYaw) * camDist, 0.24, cos(uYaw) * camDist);
  vec3 ta = vec3(0.04, -0.06, -0.08);
  vec3 cw = normalize(ta - ro);
  vec3 cu = normalize(cross(cw, vec3(0.0, 1.0, 0.0)));
  vec3 cv = cross(cu, cw);
  vec3 rd = normalize(uv.x * cu + uv.y * cv + 1.95 * cw);

  vec3 bgDark = vec3(0.025, 0.026, 0.031);
  vec3 bgLight = vec3(0.86, 0.85, 0.82);
  vec3 col = mix(bgDark, bgLight, uTheme * 0.28);

  float t = 0.0;
  float hitId = 0.0;
  for (int i = 0; i < 88; i++) {
    vec3 p = ro + rd * t;
    vec2 res = mapScene(p);
    if (res.x < 0.0012) {
      hitId = res.y;
      break;
    }
    t += res.x;
    if (t > 16.0) break;
  }

  if (hitId > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;

    vec3 toKey = uKeyPos - p;
    float kDist = length(toKey);
    vec3 l = toKey / max(kDist, 0.0001);

    // Optional architectural spotlight cone for zenith oculus drama
    vec3 spotTarget = vec3(0.08, -0.3, 0.0);
    vec3 spotAxis = normalize(spotTarget - uKeyPos);
    float spotAlign = max(dot(-l, spotAxis), 0.0);
    float spotFactor = mix(1.0, pow(spotAlign, 5.5), uSpotTightness);

    float atten = (4.8 / (1.4 + 0.24 * kDist * kDist)) * spotFactor;
    float ndotl = max(dot(n, l), 0.0);
    float shRaw = calcSoftShadow(p + n * 0.015, l, 0.03, kDist, 6.5);
    float sh = mix(1.0, shRaw, uShadowStrength);
    float ao = calcAO(p, n);

    // Neutral plaster stone albedo so 100% of drama comes from lighting
    vec3 stoneAlbedo = hitId > 1.5 ? vec3(0.80, 0.78, 0.74) : vec3(0.46, 0.45, 0.43);

    // Cool subtle shadow fill + warm key
    vec3 coolAmbient = vec3(0.76, 0.82, 0.94) * uAmbient * ao;
    vec3 direct = uKeyColor * uKeyIntensity * ndotl * sh * atten;

    // Backlit rim light grazing sculpture silhouette
    float rimFresnel = pow(1.0 - max(dot(n, v), 0.0), 3.6);
    float backAlign = smoothstep(-0.3, 0.8, dot(n, normalize(vec3(0.2, 0.5, -1.0))));
    vec3 rim = (hitId > 1.5 ? 1.0 : 0.0) * uKeyColor * rimFresnel * (0.35 + 0.65 * backAlign) * uRimIntensity * ao;

    // Subtle soft velvet sheen on stone
    vec3 h = normalize(l + v);
    float softSpec = pow(max(dot(n, h), 0.0), 18.0) * 0.08 * ndotl * sh * atten;

    col = stoneAlbedo * (coolAmbient + direct) + rim + uKeyColor * softSpec;

    // Gentle distance falloff at far edges of room
    float edgeFade = smoothstep(2.4, 5.8, length(p.xz));
    col = mix(col, bgDark * (1.0 + uAmbient * 0.8), edgeFade * 0.75);
  }

  // Subtle volumetric glow behind monolith when backlit
  if (uRimIntensity > 0.6) {
    float backGlow = exp(-length(uv - vec2(-0.02, 0.06)) * 3.1) * (uRimIntensity - 0.6) * 0.24;
    col += uKeyColor * backGlow;
  }

  // Filmic tone mapping + gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  gl_FragColor = vec4(col, 1.0);
}
`;

interface LightingCanvasProps {
  moodId: LightingMoodId;
  theme: 'dark' | 'light';
}

export function LightingCanvas({ moodId, theme }: LightingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const initial = LIGHTING_MOODS.find((m) => m.id === moodId) ?? LIGHTING_MOODS[1];

  const stateRef = useRef({
    target: initial,
    curPos: [...initial.keyPos] as [number, number, number],
    curColor: [...initial.keyColor] as [number, number, number],
    curKeyIntensity: initial.keyIntensity,
    curAmbient: initial.ambient,
    curRim: initial.rimIntensity,
    curShadow: initial.shadowStrength,
    curSpot: initial.spotTightness,
    targetYaw: 0,
    curYaw: 0,
    dragStartX: 0,
    dragStartYaw: 0,
    dragging: false,
    targetTheme: theme === 'light' ? 1 : 0,
    curTheme: theme === 'light' ? 1 : 0,
  });

  useEffect(() => {
    const found = LIGHTING_MOODS.find((m) => m.id === moodId);
    if (found) stateRef.current.target = found;
  }, [moodId]);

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

    const program = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, LIGHTING_FRAGMENT_SHADER);
    if (!program) {
      setWebglUnsupported(true);
      return;
    }

    gl.useProgram(program);
    const quad = bindFullscreenQuad(gl, program);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uYaw = gl.getUniformLocation(program, 'uYaw');
    const uKeyPos = gl.getUniformLocation(program, 'uKeyPos');
    const uKeyColor = gl.getUniformLocation(program, 'uKeyColor');
    const uKeyIntensity = gl.getUniformLocation(program, 'uKeyIntensity');
    const uAmbient = gl.getUniformLocation(program, 'uAmbient');
    const uRimIntensity = gl.getUniformLocation(program, 'uRimIntensity');
    const uShadowStrength = gl.getUniformLocation(program, 'uShadowStrength');
    const uSpotTightness = gl.getUniformLocation(program, 'uSpotTightness');
    const uTheme = gl.getUniformLocation(program, 'uTheme');

    let rafId = 0;

    const render = () => {
      const [w, h] = syncCanvasSize(canvas);
      gl.viewport(0, 0, w, h);

      const st = stateRef.current;
      const t = st.target;
      const k = 0.085;

      for (let i = 0; i < 3; i++) {
        st.curPos[i] += (t.keyPos[i] - st.curPos[i]) * k;
        st.curColor[i] += (t.keyColor[i] - st.curColor[i]) * k;
      }
      st.curKeyIntensity += (t.keyIntensity - st.curKeyIntensity) * k;
      st.curAmbient += (t.ambient - st.curAmbient) * k;
      st.curRim += (t.rimIntensity - st.curRim) * k;
      st.curShadow += (t.shadowStrength - st.curShadow) * k;
      st.curSpot += (t.spotTightness - st.curSpot) * k;
      st.curYaw += (st.targetYaw - st.curYaw) * 0.1;
      st.curTheme += (st.targetTheme - st.curTheme) * 0.1;

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uYaw, st.curYaw);
      gl.uniform3f(uKeyPos, st.curPos[0], st.curPos[1], st.curPos[2]);
      gl.uniform3f(uKeyColor, st.curColor[0], st.curColor[1], st.curColor[2]);
      gl.uniform1f(uKeyIntensity, st.curKeyIntensity);
      gl.uniform1f(uAmbient, st.curAmbient);
      gl.uniform1f(uRimIntensity, st.curRim);
      gl.uniform1f(uShadowStrength, st.curShadow);
      gl.uniform1f(uSpotTightness, st.curSpot);
      gl.uniform1f(uTheme, st.curTheme);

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

  if (webglUnsupported) {
    return (
      <div className="lm-fallback">
        当前浏览器未启用 WebGL 硬件渲染，无法运行实时布光装置。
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
        stateRef.current.dragStartX = e.clientX;
        stateRef.current.dragStartYaw = stateRef.current.targetYaw;
        setIsDragging(true);
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.dragging) return;
        const dx = e.clientX - stateRef.current.dragStartX;
        const nextYaw = stateRef.current.dragStartYaw - dx * 0.0042;
        stateRef.current.targetYaw = Math.max(-0.52, Math.min(0.52, nextYaw));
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
        stateRef.current.targetYaw = 0;
      }}
    />
  );
}
