import { useEffect, useRef } from 'react';
import type { EraId } from './tasteData';

interface EraLineageCanvasProps {
  era: EraId;
}

export function EraLineageCanvas({ era }: EraLineageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    era,
    px: 0,
    py: 0,
    curPx: 0,
    curPy: 0,
  });

  useEffect(() => {
    stateRef.current.era = era;
  }, [era]);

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
      st.curPx += (st.px - st.curPx) * 0.08;
      st.curPy += (st.py - st.curPy) * 0.08;
      const ox = st.curPx * 18;
      const oy = st.curPy * 12;

      if (st.era === 'bauhaus') {
        // 1919 BAUHAUS: Primary colors (Red/Yellow/Blue) + Circle/Triangle/Square pure composition
        ctx.fillStyle = '#f2ede1';
        ctx.fillRect(0, 0, w, h);

        // Bold structural black bars
        ctx.fillStyle = '#151513';
        ctx.fillRect(w * 0.16 + ox * 0.3, 0, 12, h);
        ctx.fillRect(0, h * 0.68 + oy * 0.3, w, 10);

        // Cobalt blue square
        ctx.fillStyle = '#1d4ea3';
        ctx.fillRect(w * 0.24 + ox * 0.5, h * 0.18 + oy * 0.5, 130, 130);

        // Bauhaus vermilion circle
        ctx.fillStyle = '#d93025';
        ctx.beginPath();
        ctx.arc(w * 0.54 + ox * 0.85, h * 0.44 + oy * 0.85, 92, 0, Math.PI * 2);
        ctx.fill();

        // Warm ochre yellow triangle
        ctx.fillStyle = '#e8b620';
        ctx.beginPath();
        ctx.moveTo(w * 0.68 + ox * 1.1, h * 0.2 + oy * 0.7);
        ctx.lineTo(w * 0.8 + ox * 1.1, h * 0.68 + oy * 0.7);
        ctx.lineTo(w * 0.56 + ox * 1.1, h * 0.68 + oy * 0.7);
        ctx.closePath();
        ctx.fill();

        // Crisp black intersecting circle outline
        ctx.strokeStyle = '#151513';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * 0.42 + ox * 0.6, h * 0.56 + oy * 0.6, 54, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#151513';
        ctx.font = '700 42px Inter, sans-serif';
        ctx.fillText('BAUHAUS 1919', w * 0.22, h * 0.86);
      } else if (st.era === 'swiss') {
        // 1957 SWISS GRID: Strict mathematical modules, stark Helvetica giant display + vermilion block
        ctx.fillStyle = '#f5f4ef';
        ctx.fillRect(0, 0, w, h);

        // Exposed strict 6-column Swiss grid
        ctx.strokeStyle = 'rgba(17, 17, 16, 0.14)';
        ctx.lineWidth = 1;
        for (let c = 1; c < 6; c++) {
          ctx.beginPath();
          ctx.moveTo((w / 6) * c, 0);
          ctx.lineTo((w / 6) * c, h);
          ctx.stroke();
        }
        for (let r = 1; r < 4; r++) {
          ctx.beginPath();
          ctx.moveTo(0, (h / 4) * r);
          ctx.lineTo(w, (h / 4) * r);
          ctx.stroke();
        }

        // Bold asymmetric Swiss vermilion bar
        ctx.fillStyle = '#df291a';
        ctx.fillRect(w / 6, h / 4, (w / 6) * 2, h / 4);

        // Giant flush-left grotesque typography
        ctx.fillStyle = '#111110';
        ctx.font = '700 76px Inter, sans-serif';
        ctx.fillText('GRID', w / 6 + 12 + ox * 0.25, h * 0.72);

        ctx.font = '600 12px Inter, sans-serif';
        ctx.fillStyle = '#111110';
        ctx.fillText('ZURICH · 1957', (w / 6) * 4 + 16, h * 0.22);
        ctx.fillText('OBJECTIVE TYPOGRAPHY', (w / 6) * 4 + 16, h * 0.34);
        ctx.fillStyle = '#555';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText('ASYMMETRY · CLARITY · ZERO ORNAMENT', (w / 6) * 4 + 16, h * 0.42);
      } else if (st.era === 'braun') {
        // 1961 BRAUN: Iconic Dieter Rams T3 Pocket Radio perforated speaker matrix + single orange dial
        ctx.fillStyle = '#e7e5de';
        ctx.fillRect(0, 0, w, h);

        const rw = Math.min(460, w - 80);
        const rh = 258;
        const rx = (w - rw) * 0.5 + ox * 0.3;
        const ry = (h - rh) * 0.5 + oy * 0.3;

        // Soft cast shadow
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.beginPath();
        ctx.roundRect(rx + 6, ry + 12, rw, rh, 12);
        ctx.fill();

        // Warm matte putty body
        ctx.fillStyle = '#f3f1eb';
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(35,34,32,0.18)';
        ctx.stroke();

        // Iconic Braun circular speaker dot matrix on left
        const sx = rx + rw * 0.31;
        const sy = ry + rh * 0.5;
        for (let gx = -5; gx <= 5; gx++) {
          for (let gy = -5; gy <= 5; gy++) {
            if (gx * gx + gy * gy <= 27) {
              ctx.fillStyle = '#262523';
              ctx.beginPath();
              ctx.arc(sx + gx * 12, sy + gy * 12, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Right tuning dial + single Braun orange dot
        const dx = rx + rw * 0.74;
        const dy = ry + rh * 0.52;
        ctx.fillStyle = '#e3e0d8';
        ctx.beginPath();
        ctx.arc(dx, dy, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(35,34,32,0.22)';
        ctx.stroke();

        ctx.fillStyle = '#e25812';
        ctx.beginPath();
        ctx.arc(dx + 22, dy - 18, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Tiny clean Braun wordmark top right
        ctx.fillStyle = '#232220';
        ctx.font = '600 13px Inter, sans-serif';
        ctx.fillText('BRAUN · 1961', rx + rw * 0.64, ry + 36);
      } else if (st.era === 'memphis') {
        // 1981 MEMPHIS MILAN: Rebellious confetti, squiggles, hard offset shadows, loud pop colors!
        ctx.fillStyle = '#fff5e4';
        ctx.fillRect(0, 0, w, h);

        // Background playful dot pattern
        ctx.fillStyle = 'rgba(17, 17, 17, 0.14)';
        for (let x = 24; x < w; x += 36) {
          for (let y = 24; y < h; y += 36) {
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Electric teal slab with hard black shadow
        ctx.fillStyle = '#111111';
        ctx.fillRect(w * 0.17 + 8 + ox * 0.6, h * 0.22 + 8 + oy * 0.6, 210, 140);
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(w * 0.17 + ox * 0.6, h * 0.22 + oy * 0.6, 210, 140);
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.17 + ox * 0.6, h * 0.22 + oy * 0.6, 210, 140);

        // Hot coral circle + acid yellow triangle
        ctx.fillStyle = '#ff5e5b';
        ctx.beginPath();
        ctx.arc(w * 0.64 + ox * 1.0, h * 0.48 + oy * 0.8, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.moveTo(w * 0.46 + ox * 1.2, h * 0.18 + oy);
        ctx.lineTo(w * 0.56 + ox * 1.2, h * 0.62 + oy);
        ctx.lineTo(w * 0.36 + ox * 1.2, h * 0.54 + oy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Iconic Memphis zigzag squiggle
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        const zx = w * 0.22;
        const zy = h * 0.78;
        for (let i = 0; i <= 10; i++) {
          const px = zx + i * 24;
          const py = zy + (i % 2 === 0 ? -12 : 12);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.fillStyle = '#111111';
        ctx.font = '700 22px Inter, sans-serif';
        ctx.fillText('MEMPHIS MILAN · 1981', w * 0.58, h * 0.82);
      } else if (st.era === 'muji') {
        // 2000s JAPANESE EMPTINESS (Kenya Hara Horizon Poster Inspiration): 92% silence + single horizon
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#f3f2ed');
        sky.addColorStop(0.68, '#ebe9e1');
        sky.addColorStop(1, '#dedbd2');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Single hairline horizon crossing vast emptiness
        const hy = h * 0.68 + oy * 0.2;
        ctx.strokeStyle = 'rgba(35, 35, 32, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, hy);
        ctx.lineTo(w, hy);
        ctx.stroke();

        // Tiny solitary ceramic vessel silhouette resting on the vast horizon
        const vx = w * 0.5 + ox * 0.35;
        ctx.fillStyle = '#2b2a27';
        ctx.beginPath();
        ctx.ellipse(vx, hy - 14, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(vx - 4, hy - 31, 8, 6);

        // Whisper shadow beneath vessel
        ctx.fillStyle = 'rgba(35,35,32,0.14)';
        ctx.beginPath();
        ctx.ellipse(vx + 6, hy + 2, 16, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Quiet typographic mark floating in silence
        ctx.fillStyle = 'rgba(35, 35, 32, 0.52)';
        ctx.font = '300 13px Inter, Noto Sans SC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('E M P T I N E S S  ·  空 的 容 器', w * 0.5, h * 0.28);
        ctx.textAlign = 'left';
      } else {
        // 2020s CONTEMPORARY DIGITAL CRAFT: Deep optical obsidian + smooth squircle glass + warm light sweep
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#08090c');
        bg.addColorStop(1, '#12141b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5 + ox * 0.4;
        const cy = h * 0.5 + oy * 0.4;

        // Moving warm architectural light behind frosted squircle slab
        const lx = cx + Math.cos(t * 0.85) * 110;
        const ly = cy + Math.sin(t * 0.85) * 45;
        const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 170);
        glow.addColorStop(0, 'rgba(225, 164, 92, 0.52)');
        glow.addColorStop(0.5, 'rgba(130, 160, 215, 0.14)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Layered frosted optical squircle monolith
        const sw = 240;
        const sh = 172;
        ctx.fillStyle = 'rgba(22, 24, 31, 0.72)';
        ctx.beginPath();
        ctx.roundRect(cx - sw * 0.5, cy - sh * 0.5, sw, sh, 38);
        ctx.fill();

        // Top grazing specular edge
        const edgeGrad = ctx.createLinearGradient(cx - sw * 0.5, cy - sh * 0.5, cx + sw * 0.5, cy + sh * 0.5);
        edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
        edgeGrad.addColorStop(0.5, 'rgba(217, 155, 82, 0.24)');
        edgeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
        ctx.strokeStyle = edgeGrad;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#f2f1ed';
        ctx.font = '500 14px Inter, sans-serif';
        ctx.fillText('OPTICS · PHYSICS · RESTRAINT', cx, cy + 4);
        ctx.fillStyle = 'rgba(242, 241, 237, 0.38)';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText('2020s CONTEMPORARY CRAFT', cx, cy + 28);
        ctx.textAlign = 'left';
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      style={{ cursor: 'default' }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        stateRef.current.px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        stateRef.current.py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }}
      onPointerLeave={() => {
        stateRef.current.px = 0;
        stateRef.current.py = 0;
      }}
    />
  );
}
