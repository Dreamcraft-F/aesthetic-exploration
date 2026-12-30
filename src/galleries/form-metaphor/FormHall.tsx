import { useState } from 'react';
import {
  CURVATURE_MODES,
  TIME_FORMS,
  type CurvatureModeId,
  type TimeFormId,
} from './formData';
import { FormStageCanvas } from './FormStageCanvas';
import { CurvatureCanvas } from './HarmonyCanvas';
import '../light-material/light-material.css';

interface FormHallProps {
  theme: 'dark' | 'light';
}

export function FormHall({ theme }: FormHallProps) {
  const [formId, setFormId] = useState<TimeFormId>('railway');
  const [curvId, setCurvId] = useState<CurvatureModeId>('squircle');

  const activeForm = TIME_FORMS.find((f) => f.id === formId) ?? TIME_FORMS[0];
  const activeCurv = CURVATURE_MODES.find((c) => c.id === curvId) ?? CURVATURE_MODES[2];

  return (
    <div>
      {/* Band 1 · Installation I: Four Sculptural Forms of Time */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-opening">
            <h1 className="at-hall-title">形态与隐喻</h1>
            <p className="at-hall-lead">
              面对同一个命题「时间」，瑞士铁路、博朗工业、建筑日晷与玻璃沙漏给出了四种截然不同的器物答案。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="时间的器物形态">
              {TIME_FORMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === formId}
                  className="lm-tab"
                  data-active={item.id === formId}
                  onClick={() => setFormId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">{activeForm.hint}</span>
          </div>

          <div className="lm-stage">
            <FormStageCanvas form={formId} theme={theme} />
          </div>

          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {activeForm.label} · {activeForm.english}
              </div>
              <p className="lm-caption-text">{activeForm.essence}</p>
            </div>

            <div className="lm-caption-metrics">
              {activeForm.metrics.map((m) => (
                <div key={m.k} className="lm-metric-line">
                  <span className="lm-metric-k">{m.k}</span>
                  <span className="lm-metric-v">{m.v}</span>
                </div>
              ))}
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">设计史参照</div>
              <p className="lm-caption-ref-text">{activeForm.references}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 · Installation II: G0 / G1 / G2 Curvature Continuity (Squircle CAD Comb) */}
      <section className="at-band" data-tone="alt">
        <div className="at-container">
          <div className="lm-section-head">
            <h2 className="lm-section-title">曲率的秘密：圆角与超椭圆</h2>
            <p className="at-hall-lead">
              为什么豪车车身与 Apple 硬件的圆角摸起来更有机？用工业 CAD 曲率梳一眼看穿 G1 与 G2 的数学差距。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="几何曲率连续性">
              {CURVATURE_MODES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={c.id === curvId}
                  className="lm-tab"
                  data-active={c.id === curvId}
                  onClick={() => setCurvId(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">观察左侧金色曲率梳与右侧 κ(s) 函数是否出现断崖</span>
          </div>

          <div className="lm-stage lm-stage-cinema">
            <CurvatureCanvas mode={curvId} theme={theme} />
          </div>

          <div className="lm-mood-caption">
            <div className="lm-mood-ratio">{activeCurv.tag}</div>
            <p className="lm-mood-text">{activeCurv.summary}</p>
          </div>
        </div>
      </section>

      {/* Band 3 · Quiet Curatorial Takeaways */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-closing">
            <div className="lm-closing-item">
              <span className="lm-closing-num">01</span>
              <h3>好形态不是换皮肤，而是换一种世界观</h3>
              <p>
                铁路钟把时间编码成精确秩序，日晷把时间编码成空间阴影，沙漏把时间编码成重力流逝——同样的数据，隐喻决定了产品的灵魂。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">02</span>
              <h3>眼睛看不懂微积分，但能瞬间感知曲率断崖</h3>
              <p>
                标准圆角在切点处的二阶导数跳变（G1 阶跃），会直接在高光反射上留下折痕；这就是工业设计痴迷超椭圆（G2 连续）的物理原因。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">03</span>
              <h3>多看真实世界的器物，少看同类软件</h3>
              <p>
                钟表、相机、建筑庭院、合成器面板已经替人类打磨了几百年的人机直觉——跨界借形，永远比照抄竞品更有生命力。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
