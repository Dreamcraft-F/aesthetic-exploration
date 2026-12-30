import { useState } from 'react';
import { AspectRatioCanvas } from './AspectRatioCanvas';
import {
  analyzeComposition,
  ASPECT_RATIOS,
  COMPOSITION_PRESETS,
  type AspectRatioId,
  type CompositionPresetId,
  type SubjectScale,
} from './compositionData';
import { TensionCanvas } from './TensionCanvas';
import '../light-material/light-material.css';
import './composition.css';

interface CompositionHallProps {
  theme: 'dark' | 'light';
}

const SCALE_OPTIONS: Array<{ id: SubjectScale; label: string }> = [
  { id: 'tiny', label: '极小' },
  { id: 'balanced', label: '适中' },
  { id: 'monumental', label: '迫近' },
];

export function CompositionHall({ theme }: CompositionHallProps) {
  const [activePresetId, setActivePresetId] = useState<CompositionPresetId | null>('thirds');
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0.64, y: 0.52 });
  const [scale, setScale] = useState<SubjectScale>('balanced');
  const [showGuides, setShowGuides] = useState<boolean>(false);

  const [ratioId, setRatioId] = useState<AspectRatioId>('2.39:1');

  const diagnosis = analyzeComposition(pos.x, pos.y, scale);
  const matchedPreset = activePresetId
    ? COMPOSITION_PRESETS.find((p) => p.id === activePresetId)
    : undefined;
  const activeRatio = ASPECT_RATIOS.find((r) => r.id === ratioId) ?? ASPECT_RATIOS[3];

  const handlePickPreset = (id: CompositionPresetId) => {
    const preset = COMPOSITION_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setActivePresetId(id);
    setPos({ x: preset.x, y: preset.y });
    setScale(preset.scale);
  };

  return (
    <div className="ct-hall">
      {/* Band 1 · Installation I: Position, Negative Space & Tension */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-opening">
            <h1 className="at-hall-title">构图、比例与张力</h1>
            <p className="at-hall-lead">
              同样的物体，放进不同位置与留白尺度里，瞬间变成庄严、孤寂、呼吸或压迫。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="构图范式">
              {COMPOSITION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={activePresetId === preset.id}
                  className="lm-tab"
                  data-active={activePresetId === preset.id}
                  data-anti={Boolean(preset.isAntiPattern)}
                  onClick={() => handlePickPreset(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="ct-subtle-tools">
              <div className="ct-scale-strip" role="group" aria-label="主体尺度">
                {SCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="ct-text-toggle"
                    data-active={scale === opt.id}
                    onClick={() => {
                      setScale(opt.id);
                      setActivePresetId(null);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="ct-tool-sep" aria-hidden="true">·</span>
              <button
                type="button"
                className="ct-text-toggle"
                data-active={showGuides}
                onClick={() => setShowGuides((g) => !g)}
              >
                {showGuides ? '隐藏黄金线' : '显示黄金线'}
              </button>
            </div>
          </div>

          <div className="lm-stage">
            <TensionCanvas
              pos={pos}
              scale={scale}
              showGuides={showGuides}
              theme={theme}
              onChangePos={(next) => {
                setPos(next);
                setActivePresetId(null);
              }}
            />
            <span className="ct-stage-whisper">直接拖动画面中的建筑主体 · 双击归中</span>
          </div>

          {/* Unboxed Museum Wall Caption */}
          <div className="lm-caption-grid">
            <div className="lm-caption-main">
              <div className="lm-caption-kicker">
                {matchedPreset ? `${matchedPreset.label} · ${matchedPreset.english}` : diagnosis.zoneName}
              </div>
              <p className="lm-caption-text">
                {matchedPreset ? matchedPreset.note : diagnosis.explanation}
              </p>
            </div>

            <div className="lm-caption-metrics">
              <div className="lm-metric-line">
                <span className="lm-metric-k">当前区位</span>
                <span className="lm-metric-v">{diagnosis.zoneName}</span>
              </div>
              <div className="lm-metric-line">
                <span className="lm-metric-k">负空间占比</span>
                <span className="lm-metric-v">~{diagnosis.negativeSpacePct}%</span>
              </div>
              <div className="lm-metric-line">
                <span className="lm-metric-k">空间情绪</span>
                <span className="lm-metric-v">{diagnosis.emotion}</span>
              </div>
            </div>

            <div className="lm-caption-refs">
              <div className="lm-metric-k">跨界参照</div>
              <p className="lm-caption-ref-text">
                {matchedPreset
                  ? matchedPreset.references
                  : '试着把主体拖到中轴、0.618 黄金点或贴近边缘，感受张力的临界跳变。'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 · Installation II: Cinema Aspect Ratio Crop */}
      <section className="at-band" data-tone="alt">
        <div className="at-container">
          <div className="lm-section-head">
            <h2 className="lm-section-title">画幅的叙事</h2>
            <p className="at-hall-lead">
              同一个暮色海面与石拱门。仅切换画框比例，画面便在静物凝视与史诗电影之间自由穿越。
            </p>
          </div>

          <div className="lm-bar">
            <div className="lm-tabs" role="tablist" aria-label="电影画幅比例">
              {ASPECT_RATIOS.map((spec) => (
                <button
                  key={spec.id}
                  type="button"
                  role="tab"
                  aria-selected={spec.id === ratioId}
                  className="lm-tab"
                  data-active={spec.id === ratioId}
                  onClick={() => setRatioId(spec.id)}
                >
                  {spec.label}
                </button>
              ))}
            </div>
            <span className="lm-hint">在取景框内拖动微调构图 · 双击复位</span>
          </div>

          <div className="lm-stage lm-stage-cinema">
            <AspectRatioCanvas ratioId={ratioId} theme={theme} />
          </div>

          <div className="lm-mood-caption">
            <div>
              <div className="lm-mood-ratio">{activeRatio.tag}</div>
              <div className="ct-ratio-usage">{activeRatio.usage}</div>
            </div>
            <p className="lm-mood-text">{activeRatio.summary}</p>
          </div>
        </div>
      </section>

      {/* Band 3 · Quiet Curatorial Takeaways */}
      <section className="at-band">
        <div className="at-container">
          <div className="lm-closing">
            <div className="lm-closing-item">
              <span className="lm-closing-num">01</span>
              <h3>留白越大，主体反而越有压迫感</h3>
              <p>
                新手总怕页面空，拼命把主角放大填满；但把主体缩到「微小与巨空」试试——大片沉默负空间会瞬间赋予它纪念碑般的尺度。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">02</span>
              <h3>忌讳「犹豫不决的半偏不倚」</h3>
              <p>
                构图最忌停在「失衡尴尬带」：要么绝对居中建立神殿仪式感，要么果断推到 0.618 黄金点或临界边缘，绝不模棱两可。
              </p>
            </div>
            <div className="lm-closing-item">
              <span className="lm-closing-num">03</span>
              <h3>做封面与首屏，先定画幅再放内容</h3>
              <p>
                想让人凝视单个精致器物，用 <em>1:1</em> 或 <em>4:3</em>；想一秒拉出空间史诗感与呼吸感，直接按 <em>2.39:1</em> 宽银幕思维裁切。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
