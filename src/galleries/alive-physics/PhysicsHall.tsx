import { useState } from 'react';
import { ForcesStageCanvas } from './ForcesStageCanvas';
import { KineticStageCanvas } from './KineticStageCanvas';
import {
  FORCE_MODES,
  PHYSICS_MODES,
  type ForceModeId,
  type PhysicsModeId,
} from './physicsData';
import '../light-material/light-material.css';

interface PhysicsHallProps {
  theme: 'dark' | 'light';
}

export function PhysicsHall({ theme }: PhysicsHallProps) {
  const [physicsMode, setPhysicsMode] = useState<PhysicsModeId>('compare');
  const [forceMode, setForceMode] = useState<ForceModeId>('magnetic');

  const activePhysics = PHYSICS_MODES.find((m) => m.id === physicsMode) ?? PHYSICS_MODES[0];
  const activeForce = FORCE_MODES.find((m) => m.id === forceMode) ?? FORCE_MODES[0];

  return (
    <div>
      {/* Band 1 · Installation I: The Feel of Mass */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-opening">
            <h1 className="at-hall-title">物理动感与生命力</h1>
            <p className="at-hall-lead">
              真实世界没有瞬启瞬停。一旦给交互赋予质量与阻尼，冰冷的界面就活了。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="物理运动模式">
              {PHYSICS_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={m.id === physicsMode}
                  className="lm-tab"
                  data-active={m.id === physicsMode}
                  data-anti={Boolean(m.isAntiPattern)}
                  onClick={() => setPhysicsMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">
              {physicsMode === 'compare'
                ? '点击画布任意横坐标，同时发车对比'
                : '点击任意处发射，或抓住球体用力甩出'}
            </span>
          </div>

          <div className="lm-stage">
            <KineticStageCanvas mode={physicsMode} theme={theme} />
          </div>

          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {activePhysics.label} · {activePhysics.english}
              </div>
              <p className="lm-caption-text">{activePhysics.essence}</p>
            </div>

            <div className="lm-caption-metrics">
              {activePhysics.metrics.map((m) => (
                <div key={m.k} className="lm-metric-line">
                  <span className="lm-metric-k">{m.k}</span>
                  <span className="lm-metric-v">{m.v}</span>
                </div>
              ))}
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">跨界参照</div>
              <p className="lm-caption-ref-text">{activePhysics.references}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 · Installation II: Invisible Forces (Magnetic, Rubber-Band, Living Breath) */}
      <section className="at-band" data-tone="alt">
        <div className="at-container">
          <div className="lm-section-head">
            <h2 className="lm-section-title">看不见的三种物理场</h2>
            <p className="at-hall-lead">
              顶级手感往往藏在“停靠、越界与静止”这三个最容易被忽略的瞬间。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="交互物理场">
              {FORCE_MODES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={f.id === forceMode}
                  className="lm-tab"
                  data-active={f.id === forceMode}
                  onClick={() => setForceMode(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">{activeForce.hint}</span>
          </div>

          <div className="lm-stage lm-stage-cinema">
            <ForcesStageCanvas mode={forceMode} theme={theme} />
          </div>

          <div className="lm-mood-caption">
            <div className="lm-mood-ratio">{activeForce.tag}</div>
            <p className="lm-mood-text">{activeForce.summary}</p>
          </div>
        </div>
      </section>

      {/* Band 3 · Quiet Curatorial Takeaways */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-closing">
            <div className="lm-closing-item">
              <span className="lm-closing-num">01</span>
              <h3>速度曲线决定“塑料感”还是“物理感”</h3>
              <p>
                看看底部的实时速度波形：线性动画是冰冷的方波，而自然界的弹簧是敏捷起步、温柔收尾的钟形衰减——人眼比仪表更敏感。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">02</span>
              <h3>高级工具的首选永远是「临界阻尼」</h3>
              <p>
                到处乱弹会很快让人疲惫；真正的旗舰手感是起手极快、落地干脆、没有多余晃动，把精力还给内容本身。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">03</span>
              <h3>用阻力代替报错，用慢呼吸代替闪烁</h3>
              <p>
                越界时给一点橡皮筋阻力，停靠时给一点磁吸刻度，休眠时用 <em>5 秒级静息呼吸</em>——物体不需要大喊大叫，自然就有了生命力。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
