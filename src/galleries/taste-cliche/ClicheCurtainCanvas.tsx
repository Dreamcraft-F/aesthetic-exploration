import { useEffect, useRef, useState } from 'react';
import type { ClicheId } from './tasteData';

interface ClicheCurtainCanvasProps {
  cliche: ClicheId;
}

export function ClicheCurtainCanvas({ cliche }: ClicheCurtainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    cliche,
    split: 0.5,
    targetSplit: 0.5,
    dragging: false,
  });

  useEffect(() => {
    stateRef.current.cliche = cliche;
  }, [cliche]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const drawClichéSide = (w: number, h: number, id: ClicheId) => {
      if (id === 'gen1-neon') {
        // 2023–2024 Gen-1 AI Template: Purple/Pink Cyber Neon + 3 Generic Feature Cards
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0f0c29');
        bg.addColorStop(0.5, '#2b1b59');
        bg.addColorStop(1, '#19133a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const g1 = ctx.createRadialGradient(w * 0.25, h * 0.2, 10, w * 0.25, h * 0.2, 220);
        g1.addColorStop(0, 'rgba(236, 72, 153, 0.38)');
        g1.addColorStop(1, 'rgba(236, 72, 153, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const g2 = ctx.createRadialGradient(w * 0.72, h * 0.3, 10, w * 0.72, h * 0.3, 240);
        g2.addColorStop(0, 'rgba(34, 211, 238, 0.3)');
        g2.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        ctx.textAlign = 'center';

        ctx.fillStyle = 'rgba(236, 72, 153, 0.22)';
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cx - 125, 58, 250, 26, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f9a8d4';
        ctx.font = '11px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('AI 驱动 · 极致轻量 · 全新 3.0 升级', cx, 75);

        const tGrad = ctx.createLinearGradient(cx - 160, 0, cx + 160, 0);
        tGrad.addColorStop(0, '#67e8f9');
        tGrad.addColorStop(0.5, '#ffffff');
        tGrad.addColorStop(1, '#f472b6');
        ctx.fillStyle = tGrad;
        ctx.font = '700 34px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('重新定义下一代智能影像', cx, 134);

        ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
        ctx.font = '13.5px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('一站式赋能您的云端创作体验，让每一次快门都充满未来科技感', cx, 166);

        const btnGrad = ctx.createLinearGradient(cx - 75, 0, cx + 75, 0);
        btnGrad.addColorStop(0, '#ec4899');
        btnGrad.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = btnGrad;
        ctx.beginPath();
        ctx.roundRect(cx - 76, 188, 152, 38, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 13px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('立即免费体验 →', cx, 211);

        const cardW = Math.min(220, (w - 140) / 3);
        const startX = cx - cardW * 1.5 - 16;
        ['极速光学', '智能调色', '云端同步'].forEach((title, i) => {
          const x = startX + i * (cardW + 16);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(x, 268, cardW, 132, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#a78bfa';
          ctx.beginPath();
          ctx.roundRect(x + 18, 286, 28, 28, 8);
          ctx.fill();

          ctx.textAlign = 'left';
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 14px Inter, Noto Sans SC, sans-serif';
          ctx.fillText(title, x + 18, 342);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
          ctx.font = '11.5px Inter, Noto Sans SC, sans-serif';
          ctx.fillText('基于先进架构打造极致', x + 18, 366);
          ctx.fillText('流畅的现代化产品体验。', x + 18, 384);
        });
        ctx.textAlign = 'left';
      } else if (id === 'gen2-serif') {
        // 2025–2026 Gen-2 AI Template: Warm Cream Paper + Faux-Poetic Serif
        ctx.fillStyle = '#f6f1e7';
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        ctx.textAlign = 'center';

        ctx.strokeStyle = 'rgba(42, 36, 30, 0.14)';
        ctx.beginPath();
        ctx.moveTo(64, 54);
        ctx.lineTo(w - 64, 54);
        ctx.stroke();

        ctx.fillStyle = '#9c5439';
        ctx.font = '11px Georgia, serif';
        ctx.fillText('ISSUE NO. 01  ·  CRAFTED FOR MINDFUL MAKERS', cx, 98);

        ctx.fillStyle = '#241e1a';
        ctx.font = '400 40px Georgia, "Noto Serif SC", serif';
        ctx.fillText('在喧嚣时代，重拾静谧之美', cx, 158);

        ctx.fillStyle = '#6e645a';
        ctx.font = '14px Georgia, "Noto Serif SC", serif';
        ctx.fillText('一款如纸张般温润的数字器物，为追求诗意与从容的创作者而生。', cx, 194);

        ctx.fillStyle = '#9c5439';
        ctx.beginPath();
        ctx.roundRect(cx - 72, 222, 144, 38, 999);
        ctx.fill();
        ctx.fillStyle = '#f6f1e7';
        ctx.font = '12.5px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('开启静谧旅程', cx, 245);

        const cardW = Math.min(220, (w - 140) / 3);
        const startX = cx - cardW * 1.5 - 16;
        ['诗意留白', '温润触感', '匠心克制'].forEach((label, i) => {
          const x = startX + i * (cardW + 16);
          ctx.fillStyle = '#ede6d8';
          ctx.strokeStyle = 'rgba(42, 36, 30, 0.12)';
          ctx.fillRect(x, 294, cardW, 108);
          ctx.strokeRect(x, 294, cardW, 108);
          ctx.textAlign = 'left';
          ctx.fillStyle = '#9c5439';
          ctx.font = '10.5px Georgia, serif';
          ctx.fillText(`0${i + 1}`, x + 18, 320);
          ctx.fillStyle = '#241e1a';
          ctx.font = '16px Georgia, "Noto Serif SC", serif';
          ctx.fillText(label, x + 18, 348);
          ctx.fillStyle = '#73685d';
          ctx.font = '11.5px Inter, Noto Sans SC, sans-serif';
          ctx.fillText('用千篇一律的文案包装产品', x + 18, 376);
        });
        ctx.textAlign = 'left';
      } else {
        // Dogmatic Cold Minimalism: Sterile Hospital / Tax-Form Over-Restraint
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#d4d4d4';
        ctx.lineWidth = 1;
        ctx.strokeRect(48, 48, w - 96, h - 96);

        ctx.fillStyle = '#111111';
        ctx.font = '12px monospace';
        ctx.fillText('OPTICAL_UNIT_SPEC_01', 76, 92);

        ctx.strokeStyle = '#e5e5e5';
        ctx.beginPath();
        ctx.moveTo(48, 112);
        ctx.lineTo(w - 48, 112);
        ctx.stroke();

        ctx.font = '500 20px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('全画幅光学相机参数说明', 76, 158);

        ctx.fillStyle = '#555555';
        ctx.font = '12.5px Inter, Noto Sans SC, sans-serif';
        ctx.fillText('本设备用于记录光线影像。以下为客观规格列表，不含任何情绪表达。', 76, 186);

        const specs = [
          'FOCAL_LENGTH     35MM FIXED',
          'APERTURE         F/1.4 — F/16',
          'BODY_MATERIAL    MACHINED BRASS',
          'WEIGHT           540G NET',
        ];
        specs.forEach((line, r) => {
          const ry = 224 + r * 42;
          ctx.strokeStyle = '#e5e5e5';
          ctx.strokeRect(76, ry, w - 152, 34);
          ctx.fillStyle = '#333';
          ctx.font = '12px monospace';
          ctx.fillText(line, 92, ry + 21);
        });
      }
    };

    const drawCraftSide = (w: number, h: number, t: number) => {
      // Independent Benchmark: Leica / Braun / Architectural Camera Lens Monograph (ZERO PathPilot tropes!)
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#08080a');
      bg.addColorStop(1, '#111216');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Left: Calm, honest typographic hierarchy (no fake poetry, no buzzword pills)
      const leftX = Math.max(54, w * 0.085);
      ctx.fillStyle = 'rgba(242, 241, 237, 0.42)';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText('MONOCHROM  ·  35MM F/1.4', leftX, h * 0.31);

      ctx.fillStyle = '#f2f1ed';
      ctx.font = '600 36px Inter, Noto Sans SC, sans-serif';
      ctx.fillText('只为光线本身而造', leftX, h * 0.41);

      ctx.fillStyle = 'rgba(242, 241, 237, 0.56)';
      ctx.font = '300 14px Inter, Noto Sans SC, sans-serif';
      ctx.fillText('黄铜切削镜筒与 11 片光学玻璃，把多余操作留给世界之外。', leftX, h * 0.49);

      // Single crisp monochrome button
      ctx.fillStyle = '#f2f1ed';
      ctx.beginPath();
      ctx.roundRect(leftX, h * 0.58, 118, 38, 999);
      ctx.fill();
      ctx.fillStyle = '#08080a';
      ctx.font = '500 13px Inter, Noto Sans SC, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('探索光学结构', leftX + 59, h * 0.58 + 23);
      ctx.textAlign = 'left';

      // Right: Sculptural Machined Camera Lens Assembly (pure precision industrial craft)
      const cx = w * 0.72;
      const cy = h * 0.5;
      const outerR = Math.min(148, h * 0.32);

      // Subtle grazing studio rim behind lens barrel
      const rimGlow = ctx.createRadialGradient(cx - 28, cy - 32, outerR * 0.4, cx, cy, outerR * 1.5);
      rimGlow.addColorStop(0, 'rgba(242, 241, 237, 0.11)');
      rimGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rimGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Anodized black aluminum outer barrel with fine knurling ticks
      const barrel = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
      barrel.addColorStop(0, '#2a2b31');
      barrel.addColorStop(0.5, '#131418');
      barrel.addColorStop(1, '#08080a');
      ctx.fillStyle = barrel;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Knurled aperture ring notches
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        ctx.strokeStyle = i % 5 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.07)';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (outerR - 10), cy + Math.sin(a) * (outerR - 10));
        ctx.lineTo(cx + Math.cos(a) * (outerR - 3), cy + Math.sin(a) * (outerR - 3));
        ctx.stroke();
      }

      // Inner stepped lens rings
      [0.78, 0.62, 0.44].forEach((s, idx) => {
        ctx.fillStyle = idx === 2 ? '#050609' : idx === 1 ? '#11131a' : '#181a21';
        ctx.beginPath();
        ctx.arc(cx, cy, outerR * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${idx === 0 ? 0.12 : 0.08})`;
        ctx.stroke();
      });

      // Coated optical glass reflection shifting subtly with time
      const sheenX = cx - outerR * 0.18 + Math.cos(t * 0.7) * 8;
      const sheenY = cy - outerR * 0.2 + Math.sin(t * 0.7) * 6;
      const coating = ctx.createRadialGradient(sheenX, sheenY, 2, cx, cy, outerR * 0.44);
      coating.addColorStop(0, 'rgba(255, 250, 240, 0.48)');
      coating.addColorStop(0.38, 'rgba(130, 175, 235, 0.18)');
      coating.addColorStop(0.7, 'rgba(217, 155, 82, 0.12)');
      coating.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coating;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.43, 0, Math.PI * 2);
      ctx.fill();

      // Single classic vermilion red alignment dot (Leica/Braun focal discipline)
      ctx.fillStyle = '#d93829';
      ctx.beginPath();
      ctx.arc(cx, cy - outerR * 0.87, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Quiet bottom technical bar
      ctx.fillStyle = 'rgba(242, 241, 237, 0.34)';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText('11 片 8 组光学镜片  ·  f/1.4  ·  540g 黄铜机身', leftX, h - 34);
    };

    const render = (now: number) => {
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
      st.split += (st.targetSplit - st.split) * 0.16;
      const splitX = st.split * w;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      drawClichéSide(w, h, st.cliche);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      drawCraftSide(w, h, t);
      ctx.restore();

      // Crisp split curtain line & grip
      ctx.strokeStyle = 'rgba(217, 155, 82, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      const hy = h * 0.5;
      ctx.fillStyle = '#0c0d10';
      ctx.strokeStyle = '#d99b52';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(splitX, hy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#f2f1ed';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(splitX - 3, hy - 4);
      ctx.lineTo(splitX - 7, hy);
      ctx.lineTo(splitX - 3, hy + 4);
      ctx.moveTo(splitX + 3, hy - 4);
      ctx.lineTo(splitX + 7, hy);
      ctx.lineTo(splitX + 3, hy + 4);
      ctx.stroke();

      ctx.font = '11px Inter, Noto Sans SC, sans-serif';
      if (splitX > 120) {
        ctx.fillStyle = st.cliche === 'gen1-neon' ? 'rgba(255,255,255,0.68)' : 'rgba(20,20,19,0.55)';
        ctx.fillText('← 时代俗套', 18, 26);
      }
      if (w - splitX > 130) {
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(242,241,237,0.65)';
        ctx.fillText('真实器物感基准 →', w - 18, 26);
        ctx.textAlign = 'left';
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateSplit = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const frac = Math.max(0.06, Math.min(0.94, (clientX - rect.left) / rect.width));
    stateRef.current.targetSplit = frac;
  };

  return (
    <canvas
      ref={canvasRef}
      className="lm-canvas"
      data-dragging={dragging}
      style={{ cursor: dragging ? 'grabbing' : 'ew-resize' }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        stateRef.current.dragging = true;
        setDragging(true);
        updateSplit(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.dragging) return;
        updateSplit(e.clientX);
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
        stateRef.current.targetSplit = 0.5;
      }}
    />
  );
}
