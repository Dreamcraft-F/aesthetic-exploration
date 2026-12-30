import { useState } from 'react';
import { LightingCanvas } from './LightingCanvas';
import { MaterialCanvas } from './MaterialCanvas';
import {
  LIGHTING_MOODS,
  MATERIALS,
  type LightingMoodId,
  type MaterialId,
} from './materialData';
import './light-material.css';

interface LightMaterialHallProps {
  theme: 'dark' | 'light';
}

export function LightMaterialHall({ theme }: LightMaterialHallProps) {
  const [materialId, setMaterialId] = useState<MaterialId>('obsidian');
  const [moodId, setMoodId] = useState<LightingMoodId>('rembrandt');

  const activeMaterial = MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[0];
  const activeMood = LIGHTING_MOODS.find((m) => m.id === moodId) ?? LIGHTING_MOODS[1];

  return (
    <div className="lm-hall">
      {/* Band 1 · Installation I: Materiality */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-opening">
            <h1 className="at-hall-title">光、影与材质</h1>
            <p className="at-hall-lead">
              同样一块几何体，光决定它的情绪，表面物理决定它的尊严。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="选择表面材质">
              {MATERIALS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === materialId}
                  className="lm-tab"
                  data-active={item.id === materialId}
                  data-anti={Boolean(item.isAntiPattern)}
                  onClick={() => setMaterialId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">在画布中拖动光源 · 双击恢复巡航</span>
          </div>

          <div className="lm-stage">
            <MaterialCanvas material={materialId} theme={theme} />
          </div>

          {/* Unboxed Museum Wall Caption */}
          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {activeMaterial.label} · {activeMaterial.english}
              </div>
              <p className="lm-caption-text">{activeMaterial.opticsEssence}</p>
            </div>

            <div className="lm-caption-metrics">
              {activeMaterial.metrics.map((m) => (
                <div key={m.k} className="lm-metric-line">
                  <span className="lm-metric-k">{m.k}</span>
                  <span className="lm-metric-v">{m.v}</span>
                </div>
              ))}
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">跨界参照</div>
              <p className="lm-caption-ref-text">{activeMaterial.references}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 · Installation II: Cinematic Lighting Moods */}
      <section className="at-band" data-tone="alt">
        <div className="at-container">
          <div className="lm-section-head">
            <h2 className="lm-section-title">光的叙事</h2>
            <p className="at-hall-lead">
              纯白素石一寸未动。只改变主光的方向、光比与软硬，就能改写整件作品的性格。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="选择布光情绪">
              {LIGHTING_MOODS.map((mood) => (
                <button
                  key={mood.id}
                  type="button"
                  role="tab"
                  aria-selected={mood.id === moodId}
                  className="lm-tab"
                  data-active={mood.id === moodId}
                  onClick={() => setMoodId(mood.id)}
                >
                  {mood.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">左右拖动微调观察视角 · 双击回正</span>
          </div>

          <div className="lm-stage lm-stage-cinema">
            <LightingCanvas moodId={moodId} theme={theme} />
          </div>

          <div className="lm-mood-caption">
            <div className="lm-mood-ratio">{activeMood.ratio}</div>
            <p className="lm-mood-text">{activeMood.summary}</p>
          </div>
        </div>
      </section>

      {/* Band 3 · Quiet Curatorial Takeaways */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-closing">
            <div className="lm-closing-item">
              <span className="lm-closing-num">01</span>
              <h3>廉价感几乎都源于「塑料反射 + 平光」</h3>
              <p>
                高饱和死色、泛白油光、没有明暗落差的正面均匀照亮——哪怕圆角再圆、字体再贵，眼睛依然会瞬间判定它像廉价玩具。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">02</span>
              <h3>高级暗色靠的不是黑，而是掠射边缘光</h3>
              <p>
                仔细看「黑曜石」与「逆光」：真正让深色界面通透而不沉闷的，是物体边缘那一圈极其克制的 1px 轮廓高光与微弱层次。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">03</span>
              <h3>以后指挥设计，直接给「材质与布光」</h3>
              <p>
                与其说“做得高级一点”，不如直接指定：<em>哑光素石质感 + 极低光比漫射</em>，或<em>黑曜石面板 + 顶光微弱轮廓高光</em>。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
