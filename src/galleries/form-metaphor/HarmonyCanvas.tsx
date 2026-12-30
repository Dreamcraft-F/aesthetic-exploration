import { useEffect, useRef } from 'react';
import type { CurvatureModeId } from './formData';

interface CurvatureCanvasProps {
  mode: CurvatureModeId;
  theme: 'dark' | 'light';
}

interface Pt {
  x: number;
  y: number;
}

/**
 * Generates a high-resolution corner curve from bottom-left (0, 1) around top-left (0, 0) to top-right (1, 0)
 * so we can compute exact mathematical curvature κ(s) and draw a real automotive CAD curvature comb!
 */
function sampleCornerCurve(mode: CurvatureModeId, steps = 140): Pt[] {
  const pts: Pt[] = [];
  const r = 0.52;

  for (let i = 0; i <= steps; i++) {
    const u = i / steps; // 0 -> 1 along corner

    if (mode === 'sharp') {
      if (u <= 0.5) {
        pts.push({ x: 0, y: 1 - u * 2 });
      } else {
        pts.push({ x: (u - 0.5) * 2, y: 0 });
      }
    } else if (mode === 'circle') {
      // Straight segment -> Circular arc (G1 tangent continuous, sudden curvature jump!) -> Straight segment
      const s1 = 0.28;
      const s2 = 0.72;
      if (u < s1) {
        const f = u / s1;
        pts.push({ x: 0, y: 1 - f * (1 - r) });
      } else if (u <= s2) {
        const f = (u - s1) / (s2 - s1);
        const ang = Math.PI + f * (Math.PI / 2);
        pts.push({ x: r + Math.cos(ang) * r, y: r + Math.sin(ang) * r });
      } else {
        const f = (u - s2) / (1 - s2);
        pts.push({ x: r + f * (1 - r), y: 0 });
      }
    } else {
      // Superellipse / Squircle (n = 4.2, smooth G2 curvature continuous from 0 -> peak -> 0!)
      const n = 4.2;
      const ang = Math.PI + u * (Math.PI / 2);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n);
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n);
      pts.push({ x: 1 + sx, y: 1 + sy });
    }
  }
  return pts;
}

export function CurvatureCanvas({ mode, theme }: CurvatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    mode,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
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
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;
      const isLight = st.themeVal > 0.5;
      const accent = isLight ? '#b86c25' : '#d99b52';

      ctx.fillStyle = isLight ? '#ebe9e3' : '#0a0b0e';
      ctx.fillRect(0, 0, w, h);

      // Left half: Magnified physical corner + live automotive CAD curvature comb!
      const size = Math.min(w * 0.34, h * 0.62, 270);
      const ox = w * 0.24;
      const oy = h * 0.22;

      const pts = sampleCornerCurve(st.mode, 120);
      const screenPts = pts.map((p) => ({ x: ox + p.x * size, y: oy + p.y * size }));

      // Subtle dark/machined surface fill inside the corner
      ctx.fillStyle = isLight ? '#dad7cf' : '#14161c';
      ctx.beginPath();
      ctx.moveTo(ox + size, oy + size);
      screenPts.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fill();

      // Compute exact numerical curvature κ(i) & outward normal for CAD curvature comb
      const combOuter: Pt[] = [];
      for (let i = 1; i < screenPts.length - 1; i++) {
        const p0 = screenPts[i - 1];
        const p1 = screenPts[i];
        const p2 = screenPts[i + 1];

        const dx1 = p1.x - p0.x;
        const dy1 = p1.y - p0.y;
        const dx2 = p2.x - p1.x;
        const dy2 = p2.y - p1.y;
        const l1 = Math.hypot(dx1, dy1) || 1;
        const l2 = Math.hypot(dx2, dy2) || 1;

        const tx1 = dx1 / l1;
        const ty1 = dy1 / l1;
        const tx2 = dx2 / l2;
        const ty2 = dy2 / l2;

        // Angle change / arc length = curvature κ
        const cross = tx1 * ty2 - ty1 * tx2;
        const avgLen = (l1 + l2) * 0.5;
        let kappa = Math.abs(cross) / Math.max(avgLen, 0.5);
        kappa = Math.min(kappa * 8800, 82);

        // Outward normal pointing upper-left
        const nx = -(ty1 + ty2) * 0.5;
        const ny = (tx1 + tx2) * 0.5;
        const nl = Math.hypot(nx, ny) || 1;
        // Ensure outward direction (negative x or negative y)
        const dir = nx + ny < 0 ? 1 : -1;
        const oxComb = p1.x + (nx / nl) * dir * kappa;
        const oyComb = p1.y + (ny / nl) * dir * kappa;
        combOuter.push({ x: oxComb, y: oyComb });

        // Draw every 3rd comb quill
        if (i % 3 === 0 && kappa > 0.6) {
          ctx.strokeStyle = isLight ? 'rgba(184,108,37,0.42)' : 'rgba(217,155,82,0.42)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(oxComb, oyComb);
          ctx.stroke();
        }
      }

      // Draw smooth envelope connecting curvature comb tips
      if (combOuter.length > 2) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        combOuter.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      }

      // Main sculptural corner contour
      ctx.strokeStyle = isLight ? '#141413' : '#f2f1ed';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      screenPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      // Gliding luminous reflection highlight sweeping along the corner contour
      const sweepIdx = Math.floor(((Math.sin(t * 1.15) * 0.5 + 0.5) * 0.8 + 0.1) * (screenPts.length - 1));
      const hp = screenPts[sweepIdx];
      const hGlow = ctx.createRadialGradient(hp.x, hp.y, 1, hp.x, hp.y, 26);
      hGlow.addColorStop(0, 'rgba(255, 245, 224, 0.92)');
      hGlow.addColorStop(1, 'rgba(217, 155, 82, 0)');
      ctx.fillStyle = hGlow;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 26, 0, Math.PI * 2);
      ctx.fill();

      // Right half: Curvature Graph κ(s) so a backend engineer sees the exact math discontinuity!
      const gx = w * 0.6;
      const gy = h * 0.66;
      const gw = Math.min(340, w * 0.32);
      const gh = 140;

      ctx.strokeStyle = isLight ? 'rgba(20,20,19,0.14)' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy - gh);
      ctx.stroke();

      ctx.font = '11px Inter, Noto Sans SC, sans-serif';
      ctx.fillStyle = isLight ? 'rgba(20,20,19,0.45)' : 'rgba(255,255,255,0.42)';
      ctx.fillText('曲率变化函数 κ(s)', gx, gy - gh - 12);

      // Draw exact analytic κ(s) curve for each mode
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const samples = 120;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        let kVal = 0;
        if (st.mode === 'sharp') {
          kVal = Math.abs(u - 0.5) < 0.014 ? 0.96 : 0;
        } else if (st.mode === 'circle') {
          // Sudden step function discontinuity at u=0.28 and u=0.72!
          kVal = u >= 0.28 && u <= 0.72 ? 0.68 : 0;
        } else {
          // Silky C2 bell curve for Squircle!
          kVal = Math.pow(Math.sin(u * Math.PI), 2.2) * 0.85;
        }
        const px = gx + u * gw;
        const py = gy - kVal * (gh - 12);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Clear annotation under graph
      ctx.fillStyle = accent;
      ctx.font = '11.5px Inter, Noto Sans SC, sans-serif';
      const caption =
        st.mode === 'sharp'
          ? '顶点处狄拉克脉冲跳变 · 刀锋折角'
          : st.mode === 'circle'
            ? '切点处阶跃断崖 · 肉眼感到“折了一下”'
            : '从 0 平滑爬升至峰值 · 零断崖光学流淌';
      ctx.fillText(caption, gx, gy + 28);

      // Left caption
      ctx.fillStyle = isLight ? 'rgba(20,20,19,0.48)' : 'rgba(255,255,255,0.42)';
      ctx.fillText('工业 CAD 曲率梳（放大剖面）', ox, oy + size + 30);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="lm-canvas" style={{ cursor: 'default' }} />;
}
