import { useEffect, useRef, useState } from 'react';
import type { ForceModeId } from './physicsData';

interface ForcesStageCanvasProps {
  mode: ForceModeId;
  theme: 'dark' | 'light';
}

export function ForcesStageCanvas({ mode, theme }: ForcesStageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    mode,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,

    // Magnetic mode pointer & spring cursor
    pointerInside: false,
    px: 0.5,
    py: 0.5,
    mx: 0.5,
    my: 0.5,
    mvx: 0,
    mvy: 0,
    activeAnchor: 1,

    // Rubber-band slab state (offset from center in px)
    slabX: 0,
    slabY: 0,
    slabVx: 0,
    slabVy: 0,
    draggingSlab: false,
    dragStartX: 0,
    dragStartY: 0,
    rawDragX: 0,
    rawDragY: 0,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.slabX = 0;
    stateRef.current.slabY = 0;
    stateRef.current.slabVx = 0;
    stateRef.current.slabVy = 0;
  }, [mode]);

  useEffect(() => {
    stateRef.current.targetTheme = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.032);
      prev = now;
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
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;
      const isLight = st.themeVal > 0.5;

      // Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        bg.addColorStop(0, '#ebe9e3');
        bg.addColorStop(1, '#e2e0d9');
      } else {
        bg.addColorStop(0, '#0a0b0e');
        bg.addColorStop(1, '#111218');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const accent = isLight ? '#b86c25' : '#d99b52';
      const inkSoft = isLight ? 'rgba(20, 20, 19, 0.45)' : 'rgba(255, 255, 255, 0.42)';
      const hairline = isLight ? 'rgba(20, 20, 19, 0.12)' : 'rgba(255, 255, 255, 0.11)';

      if (st.mode === 'magnetic') {
        const anchors = [
          { x: w * 0.25, y: h * 0.5, code: '01', name: '静默' },
          { x: w * 0.5, y: h * 0.5, code: '02', name: '聚焦' },
          { x: w * 0.75, y: h * 0.5, code: '03', name: '释放' },
        ];

        // Subtle connecting track
        ctx.strokeStyle = hairline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(anchors[0].x, anchors[0].y);
        ctx.lineTo(anchors[2].x, anchors[2].y);
        ctx.stroke();

        // Compute magnetic pull target from pointer (or autonomous slow sweep)
        const ptrX = st.pointerInside ? st.px * w : w * (0.5 + Math.sin(t * 0.7) * 0.32);
        const ptrY = st.pointerInside ? st.py * h : h * 0.5;

        let targetX = ptrX;
        let targetY = ptrY;
        let snappedIdx = -1;

        anchors.forEach((a, idx) => {
          const dist = Math.hypot(ptrX - a.x, ptrY - a.y);
          const pullRadius = 115;
          if (dist < pullRadius) {
            const strength = Math.pow(1 - dist / pullRadius, 1.5);
            // Smooth magnetic snap toward anchor well
            targetX = ptrX + (a.x - ptrX) * Math.min(0.88, strength * 1.25);
            targetY = ptrY + (a.y - ptrY) * Math.min(0.88, strength * 1.25);
            if (dist < 78) snappedIdx = idx;
          }
        });

        st.activeAnchor = snappedIdx;

        // Critically damped spring for magnetic focus ring
        const fx = (targetX - st.mx * w) * 260;
        const fy = (targetY - st.my * h) * 260;
        st.mvx += ((fx - st.mvx * 28) / 1) * dt;
        st.mvy += ((fy - st.mvy * 28) / 1) * dt;
        st.mx += (st.mvx * dt) / w;
        st.my += (st.mvy * dt) / h;

        // Render anchors with subtle gravitational halos
        anchors.forEach((a, idx) => {
          const active = idx === snappedIdx;
          const dist = Math.hypot(ptrX - a.x, ptrY - a.y);
          const proximity = Math.max(0, 1 - dist / 140);

          // Outer gravitational field ring
          ctx.strokeStyle = active
            ? accent
            : isLight
              ? `rgba(20, 20, 19, ${0.08 + proximity * 0.14})`
              : `rgba(255, 255, 255, ${0.07 + proximity * 0.14})`;
          ctx.lineWidth = active ? 1.5 : 1;
          ctx.beginPath();
          ctx.arc(a.x, a.y, 44 + proximity * 6, 0, Math.PI * 2);
          ctx.stroke();

          // Inner core dot
          ctx.fillStyle = active ? accent : inkSoft;
          ctx.beginPath();
          ctx.arc(a.x, a.y, active ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '11px Inter, Noto Sans SC, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = active ? accent : inkSoft;
          ctx.fillText(`${a.code} · ${a.name}`, a.x, a.y + 72);
          ctx.textAlign = 'left';
        });

        // Magnetic focus orb + subtle tether to raw pointer
        const curX = st.mx * w;
        const curY = st.my * h;
        if (st.pointerInside) {
          ctx.strokeStyle = isLight ? 'rgba(184, 108, 37, 0.28)' : 'rgba(217, 155, 82, 0.28)';
          ctx.beginPath();
          ctx.moveTo(ptrX, ptrY);
          ctx.lineTo(curX, curY);
          ctx.stroke();
        }

        const glow = ctx.createRadialGradient(curX, curY, 4, curX, curY, 48);
        glow.addColorStop(0, isLight ? 'rgba(184, 108, 37, 0.28)' : 'rgba(217, 155, 82, 0.34)');
        glow.addColorStop(1, 'rgba(217, 155, 82, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(curX, curY, 48, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(curX, curY, snappedIdx >= 0 ? 22 : 14, 0, Math.PI * 2);
        ctx.stroke();
      } else if (st.mode === 'rubber') {
        // --- RUBBER-BAND RESISTANCE BOUNDARY ---
        const cx = w * 0.5;
        const cy = h * 0.5;
        const limitX = Math.min(130, w * 0.16);
        const limitY = Math.min(62, h * 0.15);

        if (!st.draggingSlab) {
          // Spring back inside safe zone (to center)
          const fx = -st.slabX * 220 - st.slabVx * 22;
          const fy = -st.slabY * 220 - st.slabVy * 22;
          st.slabVx += fx * dt;
          st.slabVy += fy * dt;
          st.slabX += st.slabVx * dt;
          st.slabY += st.slabVy * dt;
        }

        // Safe boundary frame (dashed hairline)
        const boxW = limitX * 2 + 132;
        const boxH = limitY * 2 + 78;
        const isStretched = Math.abs(st.slabX) > limitX || Math.abs(st.slabY) > limitY;

        ctx.strokeStyle = isStretched ? accent : hairline;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.strokeRect(cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH);
        ctx.setLineDash([]);

        ctx.font = '10.5px Inter, Noto Sans SC, sans-serif';
        ctx.fillStyle = isStretched ? accent : inkSoft;
        ctx.textAlign = 'center';
        ctx.fillText(
          isStretched ? '阻尼越界中 · 松手回弹' : '安全边界 · 试着拖出虚线框',
          cx,
          cy - boxH * 0.5 - 12
        );
        ctx.textAlign = 'left';

        // Elastic tension line from origin
        const sx = cx + st.slabX;
        const sy = cy + st.slabY;
        ctx.strokeStyle = isStretched
          ? accent
          : isLight
            ? 'rgba(20, 20, 19, 0.16)'
            : 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        // Sculptural obsidian/stone slab
        const sw = 128;
        const sh = 72;
        const grad = ctx.createLinearGradient(sx - sw * 0.5, sy - sh * 0.5, sx + sw * 0.5, sy + sh * 0.5);
        if (isLight) {
          grad.addColorStop(0, '#2a2a28');
          grad.addColorStop(1, '#121211');
        } else {
          grad.addColorStop(0, '#25262d');
          grad.addColorStop(1, '#121318');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(sx - sw * 0.5, sy - sh * 0.5, sw, sh, 12);
        ctx.fill();

        ctx.strokeStyle = isStretched ? accent : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Subtle tactile center dot on slab
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // --- AMBIENT BREATHING RHYTHM: Mechanical 1.2s pulse vs 5.2s Human Resting Breath ---
        const left = w * 0.16;
        const right = w * 0.84;
        const span = right - left;
        const topY = h * 0.34;
        const botY = h * 0.66;

        // Top: Mechanical 1.2s harsh triangular/linear pulse
        const mechPhase = (t % 1.2) / 1.2;
        const mechVal = mechPhase < 0.5 ? mechPhase * 2 : (1 - mechPhase) * 2;

        // Bottom: 5.2s asymmetric human resting breath (inhale 2.1s, gentle hold, slow exhale 3.1s)
        const bp = (t % 5.2) / 5.2;
        let breathVal = 0;
        if (bp < 0.4) {
          const u = bp / 0.4;
          breathVal = Math.pow(Math.sin((u * Math.PI) / 2), 1.6);
        } else {
          const u = (bp - 0.4) / 0.6;
          breathVal = Math.pow(Math.cos((u * Math.PI) / 2), 2.1);
        }

        // Labels
        ctx.font = '12px Inter, Noto Sans SC, sans-serif';
        ctx.fillStyle = inkSoft;
        ctx.fillText('1.2s 机械高频闪烁 · 告警与焦虑感', left, topY - 28);
        ctx.fillStyle = accent;
        ctx.fillText('5.2s 静息生物呼吸 · 克制在场感', left, botY - 28);

        // Mechanical filament
        ctx.strokeStyle = isLight
          ? `rgba(20, 20, 19, ${0.14 + mechVal * 0.65})`
          : `rgba(255, 255, 255, ${0.12 + mechVal * 0.72})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(left, topY);
        ctx.lineTo(right, topY);
        ctx.stroke();

        ctx.fillStyle = isLight
          ? `rgba(20, 20, 19, ${0.25 + mechVal * 0.75})`
          : `rgba(255, 255, 255, ${0.25 + mechVal * 0.75})`;
        ctx.beginPath();
        ctx.arc(left + span * 0.5, topY, 4 + mechVal * 5, 0, Math.PI * 2);
        ctx.fill();

        // Living ambient breath filament (smooth volumetric glow + curved optical ribbon)
        const glowR = 26 + breathVal * 68;
        const bGlow = ctx.createRadialGradient(
          left + span * 0.5,
          botY,
          2,
          left + span * 0.5,
          botY,
          glowR * 2.2
        );
        bGlow.addColorStop(
          0,
          isLight
            ? `rgba(184, 108, 37, ${0.1 + breathVal * 0.32})`
            : `rgba(217, 155, 82, ${0.08 + breathVal * 0.38})`
        );
        bGlow.addColorStop(1, 'rgba(217, 155, 82, 0)');
        ctx.fillStyle = bGlow;
        ctx.fillRect(0, 0, w, h);

        const lineGrad = ctx.createLinearGradient(left, botY, right, botY);
        const edgeA = 0.04;
        const midA = 0.22 + breathVal * 0.76;
        lineGrad.addColorStop(0, isLight ? `rgba(184,108,37,${edgeA})` : `rgba(217,155,82,${edgeA})`);
        lineGrad.addColorStop(0.5, isLight ? `rgba(184,108,37,${midA})` : `rgba(217,155,82,${midA})`);
        lineGrad.addColorStop(1, isLight ? `rgba(184,108,37,${edgeA})` : `rgba(217,155,82,${edgeA})`);

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.5 + breathVal * 2.0;
        ctx.beginPath();
        ctx.moveTo(left, botY);
        ctx.quadraticCurveTo(left + span * 0.5, botY - breathVal * 10, right, botY);
        ctx.stroke();

        ctx.fillStyle = isLight ? '#fff7eb' : '#fff4e0';
        ctx.beginPath();
        ctx.arc(left + span * 0.5, botY - breathVal * 5, 3 + breathVal * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const rubberOffset = (raw: number, limit: number) => {
    const sign = Math.sign(raw);
    const abs = Math.abs(raw);
    if (abs <= limit) return raw;
    const excess = abs - limit;
    return sign * (limit + (excess * 0.52) / (1 + excess * 0.0065));
  };

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={dragging}
      style={{ cursor: mode === 'breath' ? 'default' : dragging ? 'grabbing' : 'grab' }}
      onPointerMove={(e) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const st = stateRef.current;
        st.pointerInside = true;
        st.px = (e.clientX - rect.left) / rect.width;
        st.py = (e.clientY - rect.top) / rect.height;

        if (st.mode === 'rubber' && st.draggingSlab) {
          const dx = e.clientX - st.dragStartX;
          const dy = e.clientY - st.dragStartY;
          const limitX = Math.min(130, rect.width * 0.16);
          const limitY = Math.min(62, rect.height * 0.15);
          st.slabX = rubberOffset(st.rawDragX + dx, limitX);
          st.slabY = rubberOffset(st.rawDragY + dy, limitY);
          st.slabVx = 0;
          st.slabVy = 0;
        }
      }}
      onPointerLeave={() => {
        stateRef.current.pointerInside = false;
      }}
      onPointerDown={(e) => {
        const st = stateRef.current;
        if (st.mode !== 'rubber') return;
        e.currentTarget.setPointerCapture(e.pointerId);
        st.draggingSlab = true;
        st.dragStartX = e.clientX;
        st.dragStartY = e.clientY;
        st.rawDragX = st.slabX;
        st.rawDragY = st.slabY;
        setDragging(true);
      }}
      onPointerUp={() => {
        stateRef.current.draggingSlab = false;
        setDragging(false);
      }}
      onPointerCancel={() => {
        stateRef.current.draggingSlab = false;
        setDragging(false);
      }}
    />
  );
}
