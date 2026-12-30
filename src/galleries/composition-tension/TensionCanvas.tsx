import { useEffect, useRef, useState } from 'react';
import type { SubjectScale } from './compositionData';

interface TensionCanvasProps {
  pos: { x: number; y: number };
  scale: SubjectScale;
  showGuides: boolean;
  theme: 'dark' | 'light';
  onChangePos: (next: { x: number; y: number }) => void;
}

const SCALE_FACTOR: Record<SubjectScale, number> = {
  tiny: 0.42,
  balanced: 0.92,
  monumental: 1.56,
};

export function TensionCanvas({
  pos,
  scale,
  showGuides,
  theme,
  onChangePos,
}: TensionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const animRef = useRef({
    curX: pos.x,
    curY: pos.y,
    targetX: pos.x,
    targetY: pos.y,
    curScale: SCALE_FACTOR[scale],
    targetScale: SCALE_FACTOR[scale],
    guideAlpha: showGuides ? 1 : 0,
    targetGuide: showGuides ? 1 : 0,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,
    dragging: false,
  });

  useEffect(() => {
    animRef.current.targetX = pos.x;
    animRef.current.targetY = pos.y;
  }, [pos.x, pos.y]);

  useEffect(() => {
    animRef.current.targetScale = SCALE_FACTOR[scale];
  }, [scale]);

  useEffect(() => {
    animRef.current.targetGuide = showGuides ? 1 : 0;
  }, [showGuides]);

  useEffect(() => {
    animRef.current.targetTheme = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const draw = (now: number) => {
      const t = now * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const st = animRef.current;
      const follow = st.dragging ? 0.28 : 0.11;
      st.curX += (st.targetX - st.curX) * follow;
      st.curY += (st.targetY - st.curY) * follow;
      st.curScale += (st.targetScale - st.curScale) * 0.11;
      st.guideAlpha += (st.targetGuide - st.guideAlpha) * 0.14;
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;

      const isLight = st.themeVal > 0.5;
      const sx = st.curX * w;
      const sy = st.curY * h;
      const baseUnit = Math.min(w, h) * 0.155 * st.curScale;

      // 1. Atmospheric architectural studio chamber backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        bgGrad.addColorStop(0, '#eae8e2');
        bgGrad.addColorStop(0.66, '#f3f2ed');
        bgGrad.addColorStop(1, '#e1dfd8');
      } else {
        bgGrad.addColorStop(0, '#0a0b0e');
        bgGrad.addColorStop(0.66, '#121318');
        bgGrad.addColorStop(1, '#08090b');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle architectural diagonal daylight / gallery beam across the wall
      const beam = ctx.createLinearGradient(w * 0.15, 0, w * 0.72, h * 0.95);
      if (isLight) {
        beam.addColorStop(0, 'rgba(255, 252, 244, 0.55)');
        beam.addColorStop(0.55, 'rgba(255, 248, 236, 0.14)');
        beam.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else {
        beam.addColorStop(0, 'rgba(225, 185, 135, 0.085)');
        beam.addColorStop(0.52, 'rgba(180, 192, 220, 0.03)');
        beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, 0);
      ctx.lineTo(w * 0.56, 0);
      ctx.lineTo(w * 0.92, h);
      ctx.lineTo(w * 0.34, h);
      ctx.closePath();
      ctx.fill();

      // Quiet horizon floor line (gives real architectural depth without clutter)
      const horizonY = h * 0.74;
      ctx.strokeStyle = isLight ? 'rgba(20, 20, 19, 0.06)' : 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      // 3. Soft ambient radial halo reacting to subject presence
      const aura = ctx.createRadialGradient(sx, sy, baseUnit * 0.1, sx, sy, baseUnit * 3.1);
      if (isLight) {
        aura.addColorStop(0, 'rgba(184, 108, 37, 0.08)');
        aura.addColorStop(1, 'rgba(184, 108, 37, 0)');
      } else {
        aura.addColorStop(0, 'rgba(217, 155, 82, 0.13)');
        aura.addColorStop(1, 'rgba(217, 155, 82, 0)');
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // 4. Sculptural Subject: Architectural Monolith Stele + Suspended Warm Amber Orb
      const monoW = baseUnit * 0.84;
      const monoH = baseUnit * 1.48;
      const mx = sx - monoW * 0.5;
      const my = sy - monoH * 0.5;

      // Grounded cast shadow stretching away from upper-left light
      const shadowOffsetX = baseUnit * 0.38;
      const shadowY = sy + monoH * 0.52;
      const shadowGrad = ctx.createRadialGradient(
        sx + shadowOffsetX * 0.45,
        shadowY,
        baseUnit * 0.08,
        sx + shadowOffsetX * 0.5,
        shadowY,
        baseUnit * 1.25
      );
      shadowGrad.addColorStop(0, isLight ? 'rgba(20, 18, 16, 0.22)' : 'rgba(0, 0, 0, 0.65)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.save();
      ctx.translate(sx + shadowOffsetX * 0.35, shadowY);
      ctx.scale(1.5, 0.28);
      ctx.beginPath();
      ctx.arc(0, 0, baseUnit * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Monolith body with sculptural shading
      const monoGrad = ctx.createLinearGradient(mx, my, mx + monoW, my + monoH);
      if (isLight) {
        monoGrad.addColorStop(0, '#2a2a28');
        monoGrad.addColorStop(0.55, '#191918');
        monoGrad.addColorStop(1, '#0f0f0e');
      } else {
        monoGrad.addColorStop(0, '#2c2d34');
        monoGrad.addColorStop(0.45, '#191a1f');
        monoGrad.addColorStop(1, '#0d0e11');
      }

      ctx.fillStyle = monoGrad;
      ctx.beginPath();
      ctx.roundRect(mx, my, monoW, monoH, Math.max(2, baseUnit * 0.04));
      ctx.fill();

      // Crisp left/top grazing specular edge on monolith
      ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx + 1, my + monoH - 2);
      ctx.lineTo(mx + 1, my + 2);
      ctx.lineTo(mx + monoW - 2, my + 2);
      ctx.stroke();

      // Subtle carved vertical architectural groove inside the monolith
      ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.moveTo(mx + monoW * 0.34, my + monoH * 0.14);
      ctx.lineTo(mx + monoW * 0.34, my + monoH * 0.86);
      ctx.stroke();

      // Suspended warm luminous accent orb beside the upper corner of the monolith
      const orbX = sx + monoW * 0.56;
      const orbY = sy - monoH * 0.22 + Math.sin(t * 1.4) * Math.max(1.5, baseUnit * 0.025);
      const orbR = Math.max(4.5, baseUnit * 0.16);

      const orbGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.2, orbX, orbY, orbR * 3.8);
      orbGlow.addColorStop(0, isLight ? 'rgba(196, 114, 38, 0.45)' : 'rgba(229, 165, 88, 0.52)');
      orbGlow.addColorStop(1, 'rgba(229, 165, 88, 0)');
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      const orbGrad = ctx.createRadialGradient(
        orbX - orbR * 0.32,
        orbY - orbR * 0.32,
        orbR * 0.1,
        orbX,
        orbY,
        orbR
      );
      orbGrad.addColorStop(0, '#fff4df');
      orbGrad.addColorStop(0.55, '#dfa056');
      orbGrad.addColorStop(1, '#8c4c19');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();

      // 5. Optional Museum Hairline Composition Guides (Golden Ratio 0.382 / 0.618 + Center Axis)
      if (st.guideAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = st.guideAlpha;

        const lineCol = isLight ? 'rgba(20, 20, 19, 0.16)' : 'rgba(255, 255, 255, 0.14)';
        const accentCol = isLight ? 'rgba(184, 108, 37, 0.55)' : 'rgba(217, 155, 82, 0.55)';

        // Phi lines (0.382 & 0.618)
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1;
        [0.382, 0.618].forEach((f) => {
          ctx.beginPath();
          ctx.moveTo(w * f, 0);
          ctx.lineTo(w * f, h);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, h * f);
          ctx.lineTo(w, h * f);
          ctx.stroke();
        });

        // Subtle center symmetry cross (dashed)
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(w * 0.5, h);
        ctx.moveTo(0, h * 0.5);
        ctx.lineTo(w, h * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tension vector from frame center to current visual mass
        ctx.strokeStyle = accentCol;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.5);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        // Center fulcrum tick & mass dot
        ctx.fillStyle = accentCol;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 2.5, 0, Math.PI * 2);
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Quiet phi coordinate labels
        ctx.font = '10px Inter, sans-serif';
        ctx.fillStyle = isLight ? 'rgba(20, 20, 19, 0.42)' : 'rgba(255, 255, 255, 0.36)';
        ctx.fillText('0.382', w * 0.382 + 6, 18);
        ctx.fillText('0.618', w * 0.618 + 6, 18);

        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.14, Math.min(0.86, (clientY - rect.top) / rect.height));
    onChangePos({ x: nx, y: ny });
  };

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={dragging}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        animRef.current.dragging = true;
        setDragging(true);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!animRef.current.dragging) return;
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        animRef.current.dragging = false;
        setDragging(false);
      }}
      onPointerCancel={() => {
        animRef.current.dragging = false;
        setDragging(false);
      }}
      onDoubleClick={() => {
        onChangePos({ x: 0.5, y: 0.5 });
      }}
    />
  );
}
