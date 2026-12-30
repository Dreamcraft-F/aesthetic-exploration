import { useEffect, useRef, useState } from 'react';
import type { TimeFormId } from './formData';

interface FormStageCanvasProps {
  form: TimeFormId;
  theme: 'dark' | 'light';
}

interface SandGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: 'top' | 'falling' | 'bottom';
  r: number;
}

function createGrains(count: number): SandGrain[] {
  const arr: SandGrain[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.sqrt(i / count);
    arr.push({
      x: (Math.random() - 0.5) * 1.4 * row,
      y: -0.14 - row * 0.62,
      vx: 0,
      vy: 0,
      phase: 'top',
      r: 1.4 + Math.random() * 1.1,
    });
  }
  return arr;
}

export function FormStageCanvas({ form, theme }: FormStageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    form,
    themeVal: theme === 'light' ? 1 : 0,
    targetTheme: theme === 'light' ? 1 : 0,

    // Shared scrubbable day-time offset in minutes (0..1440)
    customOffsetMin: 0,
    sunHour: 15.2,
    targetSunHour: 15.2,
    flipAnim: 0,

    // Hourglass particle simulation
    grains: createGrains(240),
    topRemaining: 0.72,
    flipAngle: 0,
    targetFlipAngle: 0,

    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartOffset: 0,
    dragStartSun: 15.2,
  });

  useEffect(() => {
    stateRef.current.form = form;
  }, [form]);

  useEffect(() => {
    stateRef.current.targetTheme = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let prevTime = performance.now();

    const draw = (now: number) => {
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

      const st = stateRef.current;
      st.themeVal += (st.targetTheme - st.themeVal) * 0.1;
      st.sunHour += (st.targetSunHour - st.sunHour) * 0.12;
      st.flipAngle += (st.targetFlipAngle - st.flipAngle) * 0.12;
      st.flipAnim = Math.max(0, st.flipAnim - dt * 2.8);

      const isLight = st.themeVal > 0.5;
      const date = new Date(Date.now() + st.customOffsetMin * 60000);
      const hrs = date.getHours();
      const mins = date.getMinutes();
      const secs = date.getSeconds() + date.getMilliseconds() / 1000;

      if (st.form === 'railway') {
        // =====================================================================
        // FORM 1 · SWISS SBB RAILWAY CLOCK (1944 · Hans Hilfiker)
        // =====================================================================
        ctx.fillStyle = isLight ? '#e8e6e0' : '#0a0b0e';
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.37;

        // Soft cast shadow beneath aluminum bezel
        const sh = ctx.createRadialGradient(cx, cy + R * 0.18, R * 0.65, cx, cy + R * 0.18, R * 1.25);
        sh.addColorStop(0, isLight ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.65)');
        sh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.arc(cx, cy + R * 0.18, R * 1.25, 0, Math.PI * 2);
        ctx.fill();

        // Brushed aluminum outer bezel
        const bezel = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        bezel.addColorStop(0, '#d8d8d4');
        bezel.addColorStop(0.5, '#9d9d99');
        bezel.addColorStop(1, '#585855');
        ctx.fillStyle = bezel;
        ctx.beginPath();
        ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
        ctx.fill();

        // Crisp matte white dial
        ctx.fillStyle = '#f8f8f5';
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        // 60 precision baton ticks (zero numerals!)
        for (let i = 0; i < 60; i++) {
          const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const isHour = i % 5 === 0;
          const outer = R * 0.91;
          const inner = isHour ? R * 0.72 : R * 0.84;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = isHour ? Math.max(4, R * 0.048) : Math.max(1.5, R * 0.015);
          ctx.lineCap = 'butt';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
          ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
          ctx.stroke();
        }

        // Authentic Swiss SBB behavior: second hand sweeps 360° in 58.5s, pauses 1.5s at 12!
        const sbbSec = Math.min(secs / 58.5, 1.0);
        const sAng = sbbSec * Math.PI * 2 - Math.PI / 2;
        const mAng = (mins / 60) * Math.PI * 2 - Math.PI / 2;
        const hAng = (((hrs % 12) + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2;

        // Tapered black hour & minute hands
        const drawTaperedHand = (ang: number, len: number, tail: number, width: number) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.moveTo(-tail, -width * 0.62);
          ctx.lineTo(len, -width * 0.42);
          ctx.lineTo(len, width * 0.42);
          ctx.lineTo(-tail, width * 0.62);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        drawTaperedHand(hAng, R * 0.56, R * 0.16, R * 0.075);
        drawTaperedHand(mAng, R * 0.82, R * 0.2, R * 0.056);

        // Iconic Swiss red signal lollipop second hand
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sAng);
        ctx.strokeStyle = '#d9261c';
        ctx.lineWidth = Math.max(2, R * 0.02);
        ctx.beginPath();
        ctx.moveTo(-R * 0.25, 0);
        ctx.lineTo(R * 0.66, 0);
        ctx.stroke();

        ctx.fillStyle = '#d9261c';
        ctx.beginPath();
        ctx.arc(R * 0.66, 0, R * 0.072, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, R * 0.036, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle pause indicator when second hand waits at 12
        if (secs >= 58.5) {
          ctx.font = '11px Inter, Noto Sans SC, sans-serif';
          ctx.fillStyle = '#d9261c';
          ctx.textAlign = 'center';
          ctx.fillText('SBB 1.5s 整点同步停顿', cx, cy + R + 34);
          ctx.textAlign = 'left';
        }
      } else if (st.form === 'flip') {
        // =====================================================================
        // FORM 2 · INDUSTRIAL SPLIT-FLAP CLOCK (Solari / Braun)
        // =====================================================================
        ctx.fillStyle = isLight ? '#e8e6e0' : '#090a0d';
        ctx.fillRect(0, 0, w, h);

        const hh = String(hrs).padStart(2, '0');
        const mm = String(mins).padStart(2, '0');
        const ss = String(Math.floor(secs)).padStart(2, '0');

        const cardW = Math.min(182, (w - 120) / 2.6);
        const cardH = cardW * 1.18;
        const gap = 22;
        const totalW = cardW * 2 + gap;
        const startX = (w - totalW) * 0.5;
        const cy = h * 0.5;
        const topY = cy - cardH * 0.5;

        const drawFlap = (x: number, text: string, subLabel: string, flipping: boolean) => {
          // Recessed shadow housing
          ctx.fillStyle = isLight ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.65)';
          ctx.beginPath();
          ctx.roundRect(x + 4, topY + 10, cardW, cardH, 14);
          ctx.fill();

          // Upper flap
          const upGrad = ctx.createLinearGradient(x, topY, x, cy);
          upGrad.addColorStop(0, '#222327');
          upGrad.addColorStop(1, '#18191d');
          ctx.fillStyle = upGrad;
          ctx.beginPath();
          ctx.roundRect(x, topY, cardW, cardH * 0.5 - 1.5, [12, 12, 2, 2]);
          ctx.fill();

          // Lower flap (slightly brighter from overhead angle)
          const loGrad = ctx.createLinearGradient(x, cy, x, topY + cardH);
          loGrad.addColorStop(0, '#141519');
          loGrad.addColorStop(1, '#1e1f24');
          ctx.fillStyle = loGrad;
          ctx.beginPath();
          ctx.roundRect(x, cy + 1.5, cardW, cardH * 0.5 - 1.5, [2, 2, 12, 12]);
          ctx.fill();

          // Crisp numeral centered across split hinge
          ctx.save();
          ctx.fillStyle = '#f1efe8';
          ctx.font = `600 ${Math.round(cardW * 0.62)}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x + cardW * 0.5, cy + 3);
          ctx.restore();

          // Subtle animated falling flap leaf on scrub
          if (flipping && st.flipAnim > 0.02) {
            const fold = Math.cos((1 - st.flipAnim) * Math.PI);
            ctx.save();
            ctx.translate(x + cardW * 0.5, cy);
            ctx.scale(1, Math.max(0.05, Math.abs(fold)));
            ctx.fillStyle = fold > 0 ? 'rgba(34,35,39,0.9)' : 'rgba(20,21,25,0.9)';
            ctx.fillRect(-cardW * 0.5, fold > 0 ? -cardH * 0.5 : 0, cardW, cardH * 0.5);
            ctx.restore();
          }

          // Mechanical split gap & brushed steel side hinges
          ctx.fillStyle = '#070709';
          ctx.fillRect(x, cy - 1.5, cardW, 3);

          ctx.fillStyle = '#6f7074';
          ctx.fillRect(x - 3, cy - 11, 6, 22);
          ctx.fillRect(x + cardW - 3, cy - 11, 6, 22);

          // Etched corner micro-label
          ctx.fillStyle = 'rgba(241, 239, 232, 0.36)';
          ctx.font = '10px Inter, sans-serif';
          ctx.fillText(subLabel, x + 14, topY + cardH - 12);
        };

        drawFlap(startX, hh, 'HOURS', false);
        drawFlap(startX + cardW + gap, mm, 'MINUTES', true);

        // Quiet tactile orange mechanical second ticker below
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isLight ? '#b86c25' : '#d99b52';
        ctx.fillText(`SEC  ${ss}`, w * 0.5, topY + cardH + 34);
        ctx.textAlign = 'left';
      } else if (st.form === 'sundial') {
        // =====================================================================
        // FORM 3 · ARCHITECTURAL SUNDIAL (Time told purely by Shadow & Sky)
        // =====================================================================
        const hour = st.sunHour; // 6.0 (dawn) .. 18.0 (dusk)
        const dayFrac = Math.max(0, Math.min(1, (hour - 6) / 12));
        const sunElev = Math.sin(dayFrac * Math.PI); // 0 at dawn/dusk, 1 at noon

        // Courtyard surface shifts temperature from cool dawn -> bright noon -> warm amber dusk
        const rFloor = Math.round(28 + sunElev * 165 + (dayFrac > 0.6 ? (1 - sunElev) * 45 : 0));
        const gFloor = Math.round(32 + sunElev * 158 + (dayFrac > 0.6 ? (1 - sunElev) * 18 : 0));
        const bFloor = Math.round(42 + sunElev * 145 + (dayFrac < 0.4 ? (1 - sunElev) * 35 : 0));

        const yard = ctx.createRadialGradient(w * 0.5, h * 0.54, 20, w * 0.5, h * 0.54, w * 0.7);
        yard.addColorStop(0, `rgb(${Math.min(242, rFloor + 26)}, ${Math.min(238, gFloor + 22)}, ${Math.min(230, bFloor + 16)})`);
        yard.addColorStop(1, `rgb(${Math.max(12, rFloor - 42)}, ${Math.max(14, gFloor - 42)}, ${Math.max(18, bFloor - 38)})`);
        ctx.fillStyle = yard;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.58;
        const dialR = Math.min(w, h) * 0.36;

        // Carved radial limestone courtyard rings & Roman-free minimalist hour notches
        ctx.strokeStyle = `rgba(20, 18, 16, ${0.14 + sunElev * 0.1})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, dialR, dialR * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(cx, cy, dialR * 0.62, dialR * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 13 carved hour notches from 06:00 to 18:00 across upper arc
        for (let hr = 6; hr <= 18; hr++) {
          const f = (hr - 6) / 12;
          const a = Math.PI + f * Math.PI;
          const r1 = dialR * 0.88;
          const r2 = hr % 3 === 0 ? dialR * 1.04 : dialR * 0.96;
          ctx.strokeStyle = hr % 3 === 0 ? 'rgba(20,18,16,0.34)' : 'rgba(20,18,16,0.16)';
          ctx.lineWidth = hr % 3 === 0 ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.48);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.48);
          ctx.stroke();
        }

        // Compute sweeping shadow opposite to sun angle
        const shadowAngle = Math.PI + dayFrac * Math.PI;
        const shadowLen = dialR * (0.42 + (1 - sunElev) * 0.92);
        const tipX = cx + Math.cos(shadowAngle) * shadowLen;
        const tipY = cy + Math.sin(shadowAngle) * shadowLen * 0.48;

        // Long dramatic architectural shadow cast by gnomon obelisk
        const shGrad = ctx.createLinearGradient(cx, cy, tipX, tipY);
        shGrad.addColorStop(0, `rgba(14, 14, 18, ${0.48 + sunElev * 0.2})`);
        shGrad.addColorStop(1, 'rgba(14, 14, 18, 0.04)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 11, cy);
        ctx.lineTo(cx + 11, cy);
        ctx.lineTo(tipX + 4, tipY);
        ctx.lineTo(tipX - 4, tipY);
        ctx.closePath();
        ctx.fill();

        // Central standing concrete gnomon obelisk
        const colH = Math.min(130, h * 0.28);
        const colGrad = ctx.createLinearGradient(cx - 12, cy - colH, cx + 12, cy);
        if (dayFrac < 0.5) {
          colGrad.addColorStop(0, '#f0ede5');
          colGrad.addColorStop(1, '#4a4845');
        } else {
          colGrad.addColorStop(0, '#4a4845');
          colGrad.addColorStop(1, '#f0d8ba');
        }
        ctx.fillStyle = colGrad;
        ctx.beginPath();
        ctx.roundRect(cx - 11, cy - colH, 22, colH, [11, 11, 4, 4]);
        ctx.fill();

        // Visible solar arc guide & draggable sun orb overhead
        const arcR = Math.min(w * 0.36, 360);
        const sunAng = Math.PI + dayFrac * Math.PI;
        const sunX = cx - Math.cos(sunAng) * arcR;
        const sunY = cy - 95 + Math.sin(sunAng) * 125;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.ellipse(cx, cy - 95, arcR, 125, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const sunGlow = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 44);
        sunGlow.addColorStop(0, 'rgba(255, 240, 200, 0.92)');
        sunGlow.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff9ec';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 7, 0, Math.PI * 2);
        ctx.fill();

        // Whisper solar time indicator at bottom
        const hInt = Math.floor(hour);
        const mInt = Math.floor((hour - hInt) * 60);
        const phaseName = hour < 9 ? '清晨' : hour < 14.5 ? '正午' : '黄昏';
        ctx.font = '12px Inter, Noto Sans SC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = sunElev > 0.45 ? 'rgba(20,18,16,0.65)' : 'rgba(242,241,237,0.72)';
        ctx.fillText(
          `${phaseName}  ·  ${String(hInt).padStart(2, '0')}:${String(mInt).padStart(2, '0')}  ·  阴影长度 ${(1.8 - sunElev * 1.35).toFixed(2)}×`,
          cx,
          h - 28
        );
        ctx.textAlign = 'left';
      } else {
        // =====================================================================
        // FORM 4 · KINETIC PARTICLE HOURGLASS (Time as Organic Gravity Flow)
        // =====================================================================
        ctx.fillStyle = isLight ? '#ebe9e3' : '#090a0d';
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const scale = Math.min(w, h) * 0.37;
        const accent = isLight ? '#b86c25' : '#d99b52';

        // Step particle physics
        if (st.topRemaining > 0.01) {
          st.topRemaining = Math.max(0, st.topRemaining - dt * 0.045);
        }

        let spawnedThisFrame = 0;
        for (const g of st.grains) {
          if (g.phase === 'top') {
            if (g.y > -0.18 - (1 - st.topRemaining) * 0.55 && spawnedThisFrame < 2) {
              g.phase = 'falling';
              g.x = (Math.random() - 0.5) * 0.04;
              g.y = -0.02;
              g.vx = (Math.random() - 0.5) * 0.14;
              g.vy = 0.28 + Math.random() * 0.2;
              spawnedThisFrame++;
            }
          } else if (g.phase === 'falling') {
            g.vy += 2.2 * dt;
            g.x += g.vx * dt;
            g.y += g.vy * dt;

            // Pile height grows organically as sand lands at bottom
            const pileCenter = 0.82 - (1 - st.topRemaining) * 0.42;
            const pileSurface = Math.min(0.84, pileCenter + Math.abs(g.x) * 0.58);
            if (g.y >= pileSurface) {
              g.y = pileSurface;
              g.vx = 0;
              g.vy = 0;
              g.phase = 'bottom';
            }
          }
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(st.flipAngle);

        // Minimalist hand-blown glass vessel silhouette
        const drawGlass = () => {
          ctx.beginPath();
          ctx.moveTo(-scale * 0.58, -scale * 0.88);
          ctx.lineTo(scale * 0.58, -scale * 0.88);
          ctx.bezierCurveTo(scale * 0.58, -scale * 0.28, scale * 0.06, -scale * 0.14, scale * 0.045, 0);
          ctx.bezierCurveTo(scale * 0.06, scale * 0.14, scale * 0.58, scale * 0.28, scale * 0.58, scale * 0.88);
          ctx.lineTo(-scale * 0.58, scale * 0.88);
          ctx.bezierCurveTo(-scale * 0.58, scale * 0.28, -scale * 0.06, scale * 0.14, -scale * 0.045, 0);
          ctx.bezierCurveTo(-scale * 0.06, -scale * 0.14, -scale * 0.58, -scale * 0.28, -scale * 0.58, -scale * 0.88);
          ctx.closePath();
        };

        // Subtle glass interior tint
        drawGlass();
        ctx.fillStyle = isLight ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.025)';
        ctx.fill();

        // Clip sand inside vessel
        ctx.save();
        drawGlass();
        ctx.clip();

        // Upper shrinking golden sand cone
        if (st.topRemaining > 0.01) {
          const topH = scale * 0.72 * Math.sqrt(st.topRemaining);
          const topW = scale * 0.54 * Math.sqrt(st.topRemaining);
          const topGrad = ctx.createLinearGradient(0, -topH, 0, 0);
          topGrad.addColorStop(0, accent);
          topGrad.addColorStop(1, isLight ? '#8a4a14' : '#9c6629');
          ctx.fillStyle = topGrad;
          ctx.beginPath();
          ctx.moveTo(-topW, -topH);
          ctx.lineTo(topW, -topH);
          ctx.lineTo(0, 2);
          ctx.closePath();
          ctx.fill();
        }

        // Bottom growing golden sand dune
        const botProgress = 1 - st.topRemaining;
        if (botProgress > 0.01) {
          const duneH = scale * 0.56 * Math.sqrt(botProgress);
          const botGrad = ctx.createLinearGradient(0, scale * 0.88 - duneH, 0, scale * 0.88);
          botGrad.addColorStop(0, '#f3c685');
          botGrad.addColorStop(1, accent);
          ctx.fillStyle = botGrad;
          ctx.beginPath();
          ctx.moveTo(-scale * 0.58, scale * 0.88);
          ctx.quadraticCurveTo(0, scale * 0.88 - duneH * 1.45, scale * 0.58, scale * 0.88);
          ctx.closePath();
          ctx.fill();
        }

        // Luminous falling sand stream & individual sparkling grains
        if (st.topRemaining > 0.01) {
          ctx.strokeStyle = isLight ? 'rgba(184,108,37,0.68)' : 'rgba(243,198,133,0.75)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, scale * 0.84);
          ctx.stroke();
        }

        for (const g of st.grains) {
          if (g.phase === 'top') continue;
          ctx.fillStyle = g.phase === 'falling' ? '#fff2d8' : accent;
          ctx.beginPath();
          ctx.arc(g.x * scale * 0.65, g.y * scale, g.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Crisp glass outline & vertical specular catchlight
        drawGlass();
        ctx.strokeStyle = isLight ? 'rgba(20,20,19,0.22)' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Top & bottom thin brushed metal caps
        ctx.fillStyle = isLight ? '#2a2a28' : '#26282e';
        ctx.fillRect(-scale * 0.66, -scale * 0.93, scale * 1.32, 8);
        ctx.fillRect(-scale * 0.66, scale * 0.88, scale * 1.32, 8);

        ctx.restore();

        // Quiet remaining flow note
        ctx.font = '11.5px Inter, Noto Sans SC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isLight ? 'rgba(20,20,19,0.45)' : 'rgba(242,241,237,0.42)';
        ctx.fillText(
          st.topRemaining > 0.02
            ? `余量约 ${Math.round(st.topRemaining * 100)}%  ·  点击翻转沙漏`
            : '已流尽  ·  点击翻转沙漏重新计时',
          cx,
          h - 24
        );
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
      data-dragging={dragging}
      onPointerDown={(e) => {
        const st = stateRef.current;
        if (st.form === 'hourglass') {
          st.targetFlipAngle += Math.PI;
          st.topRemaining = 0.92;
          st.grains = createGrains(240);
          return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        st.dragging = true;
        st.dragStartX = e.clientX;
        st.dragStartY = e.clientY;
        st.dragStartOffset = st.customOffsetMin;
        st.dragStartSun = st.targetSunHour;
        setDragging(true);
      }}
      onPointerMove={(e) => {
        const st = stateRef.current;
        if (!st.dragging) return;
        const dx = e.clientX - st.dragStartX;
        const dy = st.dragStartY - e.clientY;

        if (st.form === 'sundial') {
          st.targetSunHour = Math.max(6.2, Math.min(17.8, st.dragStartSun + dx * 0.018));
        } else if (st.form === 'railway' || st.form === 'flip') {
          const next = Math.round(st.dragStartOffset + (dx + dy) * 0.35);
          if (next !== st.customOffsetMin && st.form === 'flip') {
            st.flipAnim = 1;
          }
          st.customOffsetMin = next;
        }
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
        stateRef.current.customOffsetMin = 0;
        stateRef.current.targetSunHour = 15.2;
      }}
    />
  );
}
