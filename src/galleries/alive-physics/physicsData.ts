export type PhysicsModeId =
  | 'compare'
  | 'critical'
  | 'springy'
  | 'viscous'
  | 'linear';

export interface PhysicsModeSpec {
  id: PhysicsModeId;
  label: string;
  english: string;
  isAntiPattern?: boolean;
  stiffness: number;
  damping: number;
  mass: number;
  essence: string;
  metrics: Array<{ k: string; v: string }>;
  references: string;
}

export const PHYSICS_MODES: PhysicsModeSpec[] = [
  {
    id: 'compare',
    label: '同台对比',
    english: 'Linear vs. Critically Damped',
    stiffness: 190,
    damping: 26,
    mass: 1,
    essence:
      '点击任意位置让两颗球同时出发：上方按死板的匀速位移直线冲撞终点；下方按真实临界阻尼弹簧起步敏捷、落地如丝——一眼看穿“代码位移动画”与“有质量的生命感”。',
    metrics: [
      { k: '上轨', v: '匀速 Linear · 零惯性' },
      { k: '下轨', v: '临界阻尼 · ζ ≈ 0.95' },
      { k: '关键差异', v: '起手爆发力与落地减速曲线' },
    ],
    references: '普通网页过渡 vs Apple / iOS 物理动效引擎',
  },
  {
    id: 'critical',
    label: '临界阻尼',
    english: 'Critically Damped Spring',
    stiffness: 210,
    damping: 29,
    mass: 1,
    essence:
      '阻尼比接近 1.0：起手毫不拖泥带水，接近终点时把动能恰好耗尽、零多余晃动。它是所有精密工具与旗舰界面最耐用的黄金手感。',
    metrics: [
      { k: '刚度 Stiffness', v: '210 · 干脆利落' },
      { k: '阻尼比 ζ', v: '≈ 1.0 · 零超调回弹' },
      { k: '体感', v: '精密 · 克制 · 毫不拖沓' },
    ],
    references: 'macOS 窗口过渡 · Linear 面板 · PathPilot 光波展开',
  },
  {
    id: 'springy',
    label: '轻盈回弹',
    english: 'Underdamped Elastic',
    stiffness: 260,
    damping: 14,
    mass: 1,
    essence:
      '低阻尼允许物体冲过终点再轻盈回弹，像真实的金属簧片或充满活力的生物——极富趣味与触觉快感，适合独立小组件与互动玩具。',
    metrics: [
      { k: '刚度 Stiffness', v: '260 · 强劲回拉' },
      { k: '阻尼比 ζ', v: '≈ 0.43 · 明显超调' },
      { k: '体感', v: '灵动 · 俏皮 · 有弹性' },
    ],
    references: 'Dynamic Island 灵动岛 · 任天堂 Switch 菜单 · 独立互动玩具',
  },
  {
    id: 'viscous',
    label: '深海重物',
    english: 'Overdamped Heavy Mass',
    stiffness: 72,
    damping: 24,
    mass: 2.2,
    essence:
      '增加质量与粘滞阻尼后，球体仿佛在深水或浓墨中穿行——启动沉稳、停靠厚重，自带高端机械旋钮与建筑大门的份量感。',
    metrics: [
      { k: '质量 Mass', v: '2.2 · 高惯性份量' },
      { k: '阻尼比 ζ', v: '≈ 1.0 · 缓慢沉稳' },
      { k: '体感', v: '厚重 · 优雅 · 仪式感' },
    ],
    references: 'Leica 镜头阻尼环 · 豪华车门闭锁 · 电影镜头慢推',
  },
  {
    id: 'linear',
    label: '机械匀速',
    english: 'Anti-Pattern · Linear',
    isAntiPattern: true,
    stiffness: 0,
    damping: 0,
    mass: 0,
    essence:
      '反例对照：速度恒定不变，启动时凭空瞬移至全速，到达瞬间硬生生刹死。因为彻底违背牛顿惯性，大脑在 0.1 秒内就会判定它冰冷、廉价。',
    metrics: [
      { k: '加速度', v: '0 · 瞬启瞬停' },
      { k: '速度波形', v: '生硬矩形方波' },
      { k: '体感', v: '机械 · 塑料 · 电子表感' },
    ],
    references: '默认 CSS linear 动画 · 早期 PPT 飞入效果',
  },
];

export type ForceModeId = 'magnetic' | 'rubber' | 'breath';

export interface ForceModeSpec {
  id: ForceModeId;
  label: string;
  tag: string;
  hint: string;
  summary: string;
}

export const FORCE_MODES: ForceModeSpec[] = [
  {
    id: 'magnetic',
    label: '磁吸停靠',
    tag: 'MAGNETIC DETENT · 物理引力井',
    hint: '在画布内缓缓移动鼠标掠过三个锚点',
    summary:
      '不是生硬的“悬停变色”，而是让焦点在靠近目标时感受到轻微的引力牵引与顺滑吸附——就像高端音响旋钮落入刻度槽的“咔嗒”安心感。',
  },
  {
    id: 'rubber',
    label: '橡皮筋边界',
    tag: 'RUBBER-BAND RESISTANCE · 温柔越界',
    hint: '按住中间的黑曜石滑块，用力向虚线边界外拖拽再松手',
    summary:
      '普通程序碰到边界会硬生生撞墙卡死；高级交互用对数阻力让越界越来越沉重，松手后丝滑弹回——用物理阻力告诉你“到头了”，而不是用弹窗报错。',
  },
  {
    id: 'breath',
    label: '静息呼吸节律',
    tag: 'AMBIENT BREATH · 5.2s 生物节律',
    hint: '无需操作，静静对比上下两道光丝的节奏差异',
    summary:
      '上方 1.2 秒的线性闪烁像故障告警灯，令人焦躁；下方 5.2 秒非对称呼吸曲线（缓吸、轻顿、悠长呼出）贴近人类静息节律，让工具安静地“活着”。',
  },
];
