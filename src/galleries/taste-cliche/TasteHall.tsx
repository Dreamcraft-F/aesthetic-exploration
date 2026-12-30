import { useState } from 'react';
import { ClicheCurtainCanvas } from './ClicheCurtainCanvas';
import { EraLineageCanvas } from './EraLineageCanvas';
import { CLICHES, DESIGN_ERAS, type ClicheId, type EraId } from './tasteData';
import '../light-material/light-material.css';

export function TasteHall() {
  const [clicheId, setClicheId] = useState<ClicheId>('gen2-serif');
  const [eraId, setEraId] = useState<EraId>('bauhaus');

  const activeCliche = CLICHES.find((c) => c.id === clicheId) ?? CLICHES[1];
  const activeEra = DESIGN_ERAS.find((e) => e.id === eraId) ?? DESIGN_ERAS[0];

  return (
    <div>
      {/* Band 1 · Installation I: Three-Era Cliché Split Curtain */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-opening">
            <h1 className="at-hall-title">品味与时代美学</h1>
            <p className="at-hall-lead">
              品味不是背诵流派名字，而是看穿每一代泛滥模板的来龙去脉，守住自己的独立判断。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="选择要解剖的时代俗套">
              {CLICHES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === clicheId}
                  className="lm-tab"
                  data-active={item.id === clicheId}
                  onClick={() => setClicheId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">左右拖动金色幕布，对比「时代俗套」与「真实器物感」</span>
          </div>

          <div className="lm-stage">
            <ClicheCurtainCanvas cliche={clicheId} />
          </div>

          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {activeCliche.label} · {activeCliche.era}
              </div>
              <p className="lm-caption-text">{activeCliche.diagnosis}</p>
            </div>

            <div className="lm-caption-metrics">
              <div className="lm-metric-k">一眼识破的特征</div>
              {activeCliche.tells.map((t) => (
                <div key={t} className="lm-metric-v" style={{ textAlign: 'left' }}>
                  — {t}
                </div>
              ))}
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">破局动作</div>
              <p className="lm-caption-ref-text">{activeCliche.remedy}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 · Installation II: 100-Year Design Lineage (1919 -> 2020s) */}
      <section className="at-band" data-tone="alt">
        <div className="at-container">
          <div className="lm-section-head">
            <h2 className="lm-section-title">设计的百年光谱</h2>
            <p className="at-hall-lead">
              从 1919 包豪斯到今天，每一代伟大的美学都是在反叛上一代的教条。点开百年脉络，看懂今天的基因从哪来。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="设计百年脉络">
              {DESIGN_ERAS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  role="tab"
                  aria-selected={e.id === eraId}
                  className="lm-tab"
                  data-active={e.id === eraId}
                  onClick={() => setEraId(e.id)}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">轻移鼠标感受画作微视差</span>
          </div>

          <div className="lm-stage lm-stage-cinema">
            <EraLineageCanvas era={eraId} />
          </div>

          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {activeEra.year} · {activeEra.english}
              </div>
              <p className="lm-caption-text">{activeEra.rebelledAgainst}</p>
            </div>

            <div className="lm-caption-metrics">
              <div className="lm-metric-k">留给今天的基因</div>
              <p className="lm-caption-ref-text">{activeEra.legacy}</p>
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">代表人物与源流</div>
              <p className="lm-caption-ref-text">{activeEra.masters}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3 · Final Epilogue */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-closing">
            <div className="lm-closing-item">
              <span className="lm-closing-num">01</span>
              <h3>审美史本质是一部「反叛教条史」</h3>
              <p>
                包豪斯反叛雕花，孟菲斯反叛冷漠极简，今天我们反叛泛滥的 AI 模板——任何公式一旦沦为安全套路，就失去了生命力。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">02</span>
              <h3>先升维定义物理世界，再降维选技术栈</h3>
              <p>
                用光影、构图、阻尼与器物语言建立共同的视觉基准，把工具从后台引力井里拉出来，最后再决定最轻量的工程实现。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">03</span>
              <h3>真正的高级感来自真实，而非表演高级</h3>
              <p>
                无论是瑞士铁路钟、博朗收音机还是 Leica 镜筒，打动人心的从不是堆砌辞藻，而是对物理规律与人类直觉的诚实回应。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
