import { useEffect, useRef, useState } from 'react';
import { ASPECT_RATIOS, type AspectRatioId } from './compositionData';

interface AspectRatioCanvasProps {
  ratioId: AspectRatioId;
  theme: 'dark' | 'light';
}

export function AspectRatioCanvas({ ratioId, theme }: AspectRatioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const initialRatio = ASPECT_RATIOS.find((r) => r.id === ratioId)?.ratio ?? 2.39;

  const stateRef = useRef({
    curRatio: initialRatio,
    targetRatio: initialRatio,
    panX: 0,
    targetPanX: 0,
    panY: 0,
    targetPanY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startPanX: 0,
    startPanY: 0,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,
  });

  useEffect(() => {
    const spec = ASPECT_RATIOS.find((r) => r.id === ratioId);
    if (spec) stateRef.current.targetRatio = spec.ratio;
  }, [ratioId]);

  useEffect(() => {
    stateRef.current.targetTheme = theme === 'light' ? 1 : 0;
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

      const st = stateRef.current;
      st.curRatio += (st.targetRatio - st.curRatio) * 0.1;
      st.panX += (st.targetPanX - st.panX) * 0.12;
      st.panY += (st.targetPanY - st.panY) * 0.12;
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;

      const isLight = st.themeVal > 0.5;

      // Outer cinema matte background
      ctx.fillStyle = isLight ? '#e4e2dc' : '#050507';
      ctx.fillRect(0, 0, w, h);

      // Compute active cinema aperture rect inside stage with comfortable margin
      const padX = Math.min(48, w * 0.05);
      const padY = Math.min(34, h * 0.07);
      const maxW = w - padX * 2;
      const maxH = h - padY * 2;

      let fw = maxW;
      let fh = fw / st.curRatio;
      if (fh > maxH) {
        fh = maxH;
        fw = fh * st.curRatio;
      }
      const fx = (w - fw) * 0.5;
      const fy = (h - fh) * 0.5;

      // Clip to cinema aperture and render the continuous architectural horizon world
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx, fy, fw, fh);
      ctx.clip();

      const cx = w * 0.5 + st.panX;
      const cy = h * 0.5 + st.panY;
      const horizonY = cy + h * 0.11;

      // 1. Twilight architectural sky gradient
      const sky = ctx.createLinearGradient(0, fy, 0, horizonY);
      sky.addColorStop(0, '#0a0c12');
      sky.addColorStop(0.58, '#171c26');
      sky.addColorStop(0.86, '#3b2e28');
      sky.addColorStop(1, '#7a5234');
      ctx.fillStyle = sky;
      ctx.fillRect(fx, fy, fw, fh);

      // 2. Low horizon sun-glow mist (slow breathing)
      const sunX = cx - w * 0.12;
      const sunY = horizonY - h * 0.02;
      const sunGlow = ctx.createRadialGradient(
        sunX,
        sunY,
        4,
        sunX,
        sunY,
        w * (0.34 + Math.sin(t * 0.5) * 0.015)
      );
      sunGlow.addColorStop(0, 'rgba(248, 206, 146, 0.52)');
      sunGlow.addColorStop(0.32, 'rgba(218, 144, 76, 0.24)');
      sunGlow.addColorStop(1, 'rgba(218, 144, 76, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(fx, fy, fw, fh);

      // 3. Distant minimalist mountain / dune silhouettes for epic horizontal scale
      ctx.fillStyle = '#121319';
      ctx.beginPath();
      ctx.moveTo(fx - 20, horizonY);
      ctx.lineTo(cx - w * 0.36, horizonY - h * 0.08);
      ctx.lineTo(cx - w * 0.18, horizonY - h * 0.03);
      ctx.lineTo(cx + w * 0.04, horizonY - h * 0.055);
      ctx.lineTo(cx + w * 0.29, horizonY - h * 0.11);
      ctx.lineTo(fx + fw + 20, horizonY - h * 0.02);
      ctx.lineTo(fx + fw + 20, horizonY + 4);
      ctx.lineTo(fx - 20, horizonY + 4);
      ctx.closePath();
      ctx.fill();

      // 4. Reflective obsidian water / salt-flat plane below horizon
      const water = ctx.createLinearGradient(0, horizonY, 0, fy + fh);
      water.addColorStop(0, '#1e1918');
      water.addColorStop(0.35, '#111218');
      water.addColorStop(1, '#08090c');
      ctx.fillStyle = water;
      ctx.fillRect(fx, horizonY, fw, fy + fh - horizonY + 4);

      // Subtle warm reflection shimmer fading smoothly in both X and Y across dark water
      ctx.save();
      ctx.translate(sunX, horizonY);
      ctx.scale(1.6, 1.0);
      const waterShimmer = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(80, w * 0.14));
      waterShimmer.addColorStop(0, 'rgba(235, 178, 112, 0.30)');
      waterShimmer.addColorStop(0.45, 'rgba(218, 144, 76, 0.10)');
      waterShimmer.addColorStop(1, 'rgba(218, 144, 76, 0)');
      ctx.fillStyle = waterShimmer;
      ctx.beginPath();
      ctx.rect(-w * 0.2, 0, w * 0.4, fy + fh - horizonY + 8);
      ctx.fill();
      ctx.restore();

      // 5. Iconic Architectural Concrete Arch Monolith standing on the water plane
      const archH = Math.min(w, h) * 0.34;
      const archW = archH * 0.62;
      const archX = cx + w * 0.06;
      const archBaseY = horizonY + h * 0.05;

      // Water reflection of monolith
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = '#070709';
      ctx.fillRect(archX - archW * 0.5, archBaseY, archW, archH * 0.65);
      ctx.restore();

      // Monolith silhouette with warm left rim light
      ctx.fillStyle = '#0f1014';
      ctx.fillRect(archX - archW * 0.5, archBaseY - archH, archW, archH);

      // Carved oculus opening inside monolith letting twilight through
      const holeR = archW * 0.24;
      const holeY = archBaseY - archH * 0.64;
      const holeGrad = ctx.createRadialGradient(archX, holeY, 2, archX, holeY, holeR * 1.4);
      holeGrad.addColorStop(0, '#f4c78a');
      holeGrad.addColorStop(0.65, '#8c5a37');
      holeGrad.addColorStop(1, '#2d2424');
      ctx.fillStyle = holeGrad;
      ctx.beginPath();
      ctx.arc(archX, holeY, holeR, 0, Math.PI * 2);
      ctx.fill();

      // Grazing amber edge highlight on sun-facing side of monolith
      ctx.strokeStyle = 'rgba(248, 202, 140, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(archX - archW * 0.5 + 0.6, archBaseY);
      ctx.lineTo(archX - archW * 0.5 + 0.6, archBaseY - archH);
      ctx.stroke();

      // Tiny solitary human / scale figure silhouette far to the left for epic architectural scale
      const figX = cx - w * 0.14;
      const figY = archBaseY + h * 0.015;
      ctx.fillStyle = '#0c0c0f';
      ctx.fillRect(figX - 1.5, figY - 11, 3, 11);
      ctx.beginPath();
      ctx.arc(figX, figY - 13.5, 2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle horizon hairline reflection
      ctx.strokeStyle = 'rgba(245, 205, 155, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx, horizonY);
      ctx.lineTo(fx + fw, horizonY);
      ctx.stroke();

      ctx.restore();

      // Crisp hairline frame around cinema aperture
      ctx.strokeStyle = isLight ? 'rgba(20, 20, 19, 0.22)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1);

      // Subtle viewfinder corner ticks while dragging
      if (st.dragging) {
        const tick = 10;
        ctx.strokeStyle = 'rgba(217, 155, 82, 0.85)';
        ctx.lineWidth = 1.5;
        const corners: Array<[number, number, number, number]> = [
          [fx, fy, 1, 1],
          [fx + fw, fy, -1, 1],
          [fx, fy + fh, 1, -1],
          [fx + fw, fy + fh, -1, -1],
        ];
        corners.forEach(([x0, y0, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(x0, y0 + dy * tick);
          ctx.lineTo(x0, y0);
          ctx.lineTo(x0 + dx * tick, y0);
          ctx.stroke();
        });
      }

      // Quiet ratio watermark tucked in bottom-right of matte
      ctx.font = '11px Inter, sans-serif';
      ctx.fillStyle = isLight ? 'rgba(20, 20, 19, 0.42)' : 'rgba(255, 255, 255, 0.34)';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.curRatio.toFixed(2)} : 1`, fx + fw, fy + fh + 18);
      ctx.textAlign = 'left';

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={dragging}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        stateRef.current.dragging = true;
        stateRef.current.dragStartX = e.clientX;
        stateRef.current.dragStartY = e.clientY;
        stateRef.current.startPanX = stateRef.current.targetPanX;
        stateRef.current.startPanY = stateRef.current.targetPanY;
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.dragging) return;
        const dx = e.clientX - stateRef.current.dragStartX;
        const dy = e.clientY - stateRef.current.dragStartY;
        stateRef.current.targetPanX = Math.max(-130, Math.min(130, stateRef.current.startPanX + dx * 0.75));
        stateRef.current.targetPanY = Math.max(-55, Math.min(55, stateRef.current.startPanY + dy * 0.55));
      }}
      onPointerUp={() => {
        stateRef.current.dragging = false;
        setDragging(false);
      }}
      onPointerCancel={() => {
        stateRef.current.dragging = false;
        setDragging(false);
      }}
      onDoubleClick={() => {
        stateRef.current.targetPanX = 0;
        stateRef.current.targetPanY = 0;
      }}
    />
  );
}
