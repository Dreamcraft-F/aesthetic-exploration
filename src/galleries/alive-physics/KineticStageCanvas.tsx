import { useEffect, useRef, useState } from 'react';
import { PHYSICS_MODES, type PhysicsModeId } from './physicsData';

interface KineticStageCanvasProps {
  mode: PhysicsModeId;
  theme: 'dark' | 'light';
}

interface TrailPt {
  x: number;
  y: number;
}

export function KineticStageCanvas({ mode, theme }: KineticStageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const simRef = useRef({
    mode,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,

    // Primary spring orb (normalized canvas coords)
    x: 0.28,
    y: 0.5,
    vx: 0,
    vy: 0,
    tx: 0.72,
    ty: 0.5,

    // Linear orb (used for 'linear' and 'compare' top rail)
    lx: 0.28,
    ly: 0.34,
    lStartX: 0.28,
    lStartY: 0.34,
    lTargetX: 0.72,
    lTargetY: 0.34,
    lProgress: 0,
    lDuration: 0.58,

    // Secondary compare spring orb (bottom rail)
    cx: 0.28,
    cy: 0.66,
    cvx: 0,
    cvy: 0,
    cTargetX: 0.72,

    dragging: false,
    lastPx: 0,
    lastPy: 0,
    lastTime: 0,
    throwVx: 0,
    throwVy: 0,

    trail: [] as TrailPt[],
    speedHistory: new Array(90).fill(0) as number[],
    linearSpeedHistory: new Array(90).fill(0) as number[],
    lastAutoDemo: 0,
    userInteracted: false,
  });

  useEffect(() => {
    const st = simRef.current;
    st.mode = mode;
    st.trail = [];
    st.speedHistory.fill(0);
    st.linearSpeedHistory.fill(0);
    // Trigger an immediate expressive launch on mode switch so the difference is felt instantly
    if (mode === 'compare') {
      st.lx = 0.2;
      st.lStartX = 0.2;
      st.lTargetX = 0.8;
      st.lProgress = 0;
      st.cx = 0.2;
      st.cvx = 0;
      st.cTargetX = 0.8;
    } else if (mode === 'linear') {
      st.lStartX = st.x;
      st.lStartY = st.y;
      st.lTargetX = st.x > 0.5 ? 0.24 : 0.76;
      st.lTargetY = 0.48;
      st.lx = st.x;
      st.ly = st.y;
      st.lProgress = 0;
      st.tx = st.lTargetX;
      st.ty = st.lTargetY;
    } else {
      st.tx = st.x > 0.5 ? 0.24 : 0.76;
      st.ty = 0.48;
    }
  }, [mode]);

  useEffect(() => {
    simRef.current.targetTheme = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let prevTime = performance.now();

    const drawOrb = (
      px: number,
      py: number,
      r: number,
      accent: boolean,
      isLight: boolean
    ) => {
      // Soft floor aura
      const aura = ctx.createRadialGradient(px, py, r * 0.2, px, py, r * 3.0);
      if (accent) {
        aura.addColorStop(0, isLight ? 'rgba(184, 108, 37, 0.28)' : 'rgba(217, 155, 82, 0.34)');
        aura.addColorStop(1, 'rgba(217, 155, 82, 0)');
      } else {
        aura.addColorStop(0, isLight ? 'rgba(20, 20, 19, 0.14)' : 'rgba(255, 255, 255, 0.12)');
        aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, r * 3.0, 0, Math.PI * 2);
      ctx.fill();

      // Sculptural sphere body
      const grad = ctx.createRadialGradient(
        px - r * 0.32,
        py - r * 0.34,
        r * 0.08,
        px,
        py,
        r
      );
      if (accent) {
        grad.addColorStop(0, '#fff5e4');
        grad.addColorStop(0.5, '#d99b52');
        grad.addColorStop(1, '#7c4617');
      } else if (isLight) {
        grad.addColorStop(0, '#5a5a57');
        grad.addColorStop(0.55, '#262624');
        grad.addColorStop(1, '#111110');
      } else {
        grad.addColorStop(0, '#e5e5e2');
        grad.addColorStop(0.52, '#7c7d85');
        grad.addColorStop(1, '#27282e');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.032);
      prevTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const st = simRef.current;
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;
      const isLight = st.themeVal > 0.5;

      // Subtle periodic autonomous pulse in compare mode if untouched
      if (st.mode === 'compare' && !st.userInteracted && now - st.lastAutoDemo > 2900) {
        st.lastAutoDemo = now;
        const nextX = st.cTargetX > 0.5 ? 0.2 : 0.8;
        st.lStartX = st.lx;
        st.lTargetX = nextX;
        st.lProgress = 0;
        st.cTargetX = nextX;
      }

      // 1. Clean Gallery Chamber Background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        bg.addColorStop(0, '#ebe9e3');
        bg.addColorStop(1, '#e1dfd8');
      } else {
        bg.addColorStop(0, '#0a0b0e');
        bg.addColorStop(1, '#101116');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle calibration dot matrix (architectural restraint)
      ctx.fillStyle = isLight ? 'rgba(20, 20, 19, 0.08)' : 'rgba(255, 255, 255, 0.06)';
      const step = 44;
      for (let gx = step; gx < w; gx += step) {
        for (let gy = step; gy < h - 76; gy += step) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }

      const spec = PHYSICS_MODES.find((m) => m.id === st.mode) ?? PHYSICS_MODES[0];

      if (st.mode === 'compare') {
        // --- SPLIT COMPARE RACE: Top = Linear (Dead), Bottom = Spring (Alive) ---
        const topY = h * 0.31;
        const botY = h * 0.61;
        const leftEdge = w * 0.2;
        const rightEdge = w * 0.8;

        // Rails
        ctx.strokeStyle = isLight ? 'rgba(20, 20, 19, 0.12)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        [topY, botY].forEach((ry) => {
          ctx.beginPath();
          ctx.moveTo(leftEdge, ry);
          ctx.lineTo(rightEdge, ry);
          ctx.stroke();

          // End ticks
          ctx.beginPath();
          ctx.moveTo(leftEdge, ry - 6);
          ctx.lineTo(leftEdge, ry + 6);
          ctx.moveTo(rightEdge, ry - 6);
          ctx.lineTo(rightEdge, ry + 6);
          ctx.stroke();
        });

        // Step Linear orb (constant speed -> abrupt stop)
        const prevLx = st.lx;
        if (st.lProgress < 1) {
          st.lProgress = Math.min(1, st.lProgress + dt / st.lDuration);
          st.lx = st.lStartX + (st.lTargetX - st.lStartX) * st.lProgress;
        }
        const linearSpeed = Math.abs(st.lx - prevLx) / Math.max(dt, 0.001);

        // Step Spring orb (critically damped physics)
        const force = (st.cTargetX - st.cx) * spec.stiffness;
        const damp = -st.cvx * spec.damping;
        st.cvx += ((force + damp) / spec.mass) * dt;
        st.cx += st.cvx * dt;
        const springSpeed = Math.abs(st.cvx);

        st.linearSpeedHistory.push(Math.min(linearSpeed / 2.2, 1));
        if (st.linearSpeedHistory.length > 90) st.linearSpeedHistory.shift();

        st.speedHistory.push(Math.min(springSpeed / 3.2, 1));
        if (st.speedHistory.length > 90) st.speedHistory.shift();

        // Target ring indicators
        const targetPx = st.cTargetX * w;
        ctx.strokeStyle = isLight ? 'rgba(184, 108, 37, 0.45)' : 'rgba(217, 155, 82, 0.45)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(targetPx, topY, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(targetPx, botY, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Labels
        ctx.font = '11.5px Inter, Noto Sans SC, sans-serif';
        ctx.fillStyle = isLight ? 'rgba(20, 20, 19, 0.45)' : 'rgba(255, 255, 255, 0.38)';
        ctx.fillText('线性匀速 · 瞬启瞬停', leftEdge, topY - 24);
        ctx.fillStyle = isLight ? '#b86c25' : '#d99b52';
        ctx.fillText('临界阻尼弹簧 · 起手敏捷、落地如丝', leftEdge, botY - 24);

        drawOrb(st.lx * w, topY, 17, false, isLight);
        drawOrb(st.cx * w, botY, 17, true, isLight);
      } else {
        // --- SINGLE OPEN KINETIC STAGE (Click anywhere OR grab & fling!) ---
        let speedNorm = 0;

        if (st.mode === 'linear') {
          const prevX = st.lx;
          const prevY = st.ly;
          if (!st.dragging && st.lProgress < 1) {
            st.lProgress = Math.min(1, st.lProgress + dt / 0.56);
            st.lx = st.lStartX + (st.lTargetX - st.lStartX) * st.lProgress;
            st.ly = st.lStartY + (st.lTargetY - st.lStartY) * st.lProgress;
          }
          st.x = st.lx;
          st.y = st.ly;
          speedNorm = Math.hypot(st.lx - prevX, st.ly - prevY) / Math.max(dt, 0.001) / 2.6;
        } else {
          if (!st.dragging) {
            const fx = (st.tx - st.x) * spec.stiffness;
            const fy = (st.ty - st.y) * spec.stiffness;
            const dx = -st.vx * spec.damping;
            const dy = -st.vy * spec.damping;
            st.vx += ((fx + dx) / spec.mass) * dt;
            st.vy += ((fy + dy) / spec.mass) * dt;
            st.x += st.vx * dt;
            st.y += st.vy * dt;

            // Gentle wall containment if thrown hard
            if (st.x < 0.06) {
              st.x = 0.06;
              st.vx = Math.abs(st.vx) * 0.55;
            } else if (st.x > 0.94) {
              st.x = 0.94;
              st.vx = -Math.abs(st.vx) * 0.55;
            }
            if (st.y < 0.1) {
              st.y = 0.1;
              st.vy = Math.abs(st.vy) * 0.55;
            } else if (st.y > 0.78) {
              st.y = 0.78;
              st.vy = -Math.abs(st.vy) * 0.55;
            }
          }
          speedNorm = Math.hypot(st.vx, st.vy) / 3.4;
        }

        st.speedHistory.push(Math.min(speedNorm, 1));
        if (st.speedHistory.length > 90) st.speedHistory.shift();

        // Update luminous motion ribbon
        st.trail.push({ x: st.x * w, y: st.y * h });
        if (st.trail.length > 26) st.trail.shift();

        // Target anchor crosshair
        const tpx = st.tx * w;
        const tpy = st.ty * h;
        ctx.strokeStyle = isLight ? 'rgba(20, 20, 19, 0.2)' : 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tpx, tpy, 10, 0, Math.PI * 2);
        ctx.moveTo(tpx - 16, tpy);
        ctx.lineTo(tpx + 16, tpy);
        ctx.moveTo(tpx, tpy - 16);
        ctx.lineTo(tpx, tpy + 16);
        ctx.stroke();

        // Elastic tether line while moving or dragging
        const orbX = st.x * w;
        const orbY = st.y * h;
        ctx.strokeStyle =
          st.mode === 'linear'
            ? isLight
              ? 'rgba(20, 20, 19, 0.14)'
              : 'rgba(255, 255, 255, 0.14)'
            : isLight
              ? 'rgba(184, 108, 37, 0.32)'
              : 'rgba(217, 155, 82, 0.34)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(tpx, tpy);
        ctx.lineTo(orbX, orbY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Luminous velocity trail
        for (let i = 1; i < st.trail.length; i++) {
          const alpha = (i / st.trail.length) * 0.42;
          ctx.strokeStyle =
            st.mode === 'linear'
              ? isLight
                ? `rgba(20, 20, 19, ${alpha * 0.5})`
                : `rgba(255, 255, 255, ${alpha * 0.45})`
              : isLight
                ? `rgba(184, 108, 37, ${alpha})`
                : `rgba(217, 155, 82, ${alpha})`;
          ctx.lineWidth = (i / st.trail.length) * 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(st.trail[i - 1].x, st.trail[i - 1].y);
          ctx.lineTo(st.trail[i].x, st.trail[i].y);
          ctx.stroke();
        }

        drawOrb(orbX, orbY, 21, st.mode !== 'linear', isLight);
      }

      // 2. Whisper-quiet etched velocity oscilloscope along the bottom floor
      const oscLeft = 24;
      const oscRight = w - 24;
      const oscBaseY = h - 18;
      const oscHeight = 42;

      ctx.strokeStyle = isLight ? 'rgba(20, 20, 19, 0.08)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(oscLeft, oscBaseY);
      ctx.lineTo(oscRight, oscBaseY);
      ctx.stroke();

      const drawTrace = (arr: number[], stroke: string) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i < arr.length; i++) {
          const px = oscLeft + (i / (arr.length - 1)) * (oscRight - oscLeft);
          const py = oscBaseY - arr[i] * oscHeight;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };

      if (st.mode === 'compare') {
        drawTrace(
          st.linearSpeedHistory,
          isLight ? 'rgba(20, 20, 19, 0.32)' : 'rgba(255, 255, 255, 0.32)'
        );
        drawTrace(st.speedHistory, isLight ? '#b86c25' : '#d99b52');
      } else {
        drawTrace(
          st.speedHistory,
          st.mode === 'linear'
            ? isLight
              ? 'rgba(20, 20, 19, 0.45)'
              : 'rgba(255, 255, 255, 0.45)'
            : isLight
              ? '#b86c25'
              : '#d99b52'
        );
      }

      ctx.font = '10px Inter, sans-serif';
      ctx.fillStyle = isLight ? 'rgba(20, 20, 19, 0.36)' : 'rgba(255, 255, 255, 0.3)';
      ctx.fillText('实时速度曲线 |v(t)|', oscLeft, oscBaseY - oscHeight - 4);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toNorm = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      nx: Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width)),
      ny: Math.max(0.12, Math.min(0.76, (clientY - rect.top) / rect.height)),
      w: rect.width,
      h: rect.height,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={dragging}
      onPointerDown={(e) => {
        const { nx, ny, w, h } = toNorm(e.clientX, e.clientY);
        const st = simRef.current;
        st.userInteracted = true;

        if (st.mode === 'compare') {
          const targetX = Math.max(0.2, Math.min(0.8, nx));
          st.lStartX = st.lx;
          st.lTargetX = targetX;
          st.lProgress = 0;
          st.cTargetX = targetX;
          return;
        }

        // Check if grabbing near orb to fling/throw it!
        const distPx = Math.hypot((nx - st.x) * w, (ny - st.y) * h);
        if (distPx < 48 && st.mode !== 'linear') {
          e.currentTarget.setPointerCapture(e.pointerId);
          st.dragging = true;
          st.lastPx = nx;
          st.lastPy = ny;
          st.lastTime = performance.now();
          st.throwVx = 0;
          st.throwVy = 0;
          setDragging(true);
        } else {
          // Click anywhere to launch toward target
          st.tx = nx;
          st.ty = ny;
          if (st.mode === 'linear') {
            st.lStartX = st.lx;
            st.lStartY = st.ly;
            st.lTargetX = nx;
            st.lTargetY = ny;
            st.lProgress = 0;
          }
        }
      }}
      onPointerMove={(e) => {
        const st = simRef.current;
        if (!st.dragging) return;
        const { nx, ny } = toNorm(e.clientX, e.clientY);
        const now = performance.now();
        const dt = Math.max((now - st.lastTime) / 1000, 0.008);
        st.throwVx = (nx - st.lastPx) / dt;
        st.throwVy = (ny - st.lastPy) / dt;
        st.x = nx;
        st.y = ny;
        st.vx = 0;
        st.vy = 0;
        st.lastPx = nx;
        st.lastPy = ny;
        st.lastTime = now;
      }}
      onPointerUp={() => {
        const st = simRef.current;
        if (!st.dragging) return;
        st.dragging = false;
        setDragging(false);
        // Inject true physical throw velocity on release!
        st.vx = Math.max(-5, Math.min(5, st.throwVx * 0.85));
        st.vy = Math.max(-5, Math.min(5, st.throwVy * 0.85));
      }}
      onPointerCancel={() => {
        simRef.current.dragging = false;
        setDragging(false);
      }}
    />
  );
}
