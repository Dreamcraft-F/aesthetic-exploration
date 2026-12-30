export type CompositionPresetId =
  | 'symmetry'
  | 'thirds'
  | 'vastness'
  | 'edge'
  | 'awkward';

export type SubjectScale = 'tiny' | 'balanced' | 'monumental';

export interface CompositionPreset {
  id: CompositionPresetId;
  label: string;
  english: string;
  isAntiPattern?: boolean;
  /** Normalized position in canvas [0..1] */
  x: number;
  y: number;
  scale: SubjectScale;
  note: string;
  references: string;
}

export const COMPOSITION_PRESETS: CompositionPreset[] = [
  {
    id: 'symmetry',
    label: '中轴对称',
    english: 'Sacred Symmetry',
    x: 0.5,
    y: 0.5,
    scale: 'balanced',
    note: '绝对居中消除一切方向偏好，释放出神殿般的庄严、克制与笃定——适合确立核心主张或展示唯一主角。',
    references: '库布里克一点透视 · Apple 发布会主视觉 · 古典建筑中轴',
  },
  {
    id: 'thirds',
    label: '黄金偏心',
    english: 'Asymmetric Poise',
    x: 0.64,
    y: 0.52,
    scale: 'balanced',
    note: '把主体推离中轴至黄金分割点，左侧留出大面积沉默呼吸区，视线在“主体 ↔ 负空间”之间自然往复流动。',
    references: '黄金分割 0.618 · 日本枯山水构图 · 旗舰产品落地页首屏',
  },
  {
    id: 'vastness',
    label: '微小与巨空',
    english: 'Monumental Negative Space',
    x: 0.36,
    y: 0.68,
    scale: 'tiny',
    note: '刻意把主体缩到极小并沉于下方，用超过 85% 的纯粹留白反衬出空间的浩瀚、孤寂与敬畏感。',
    references: '《沙丘》空镜 · 安藤忠雄光影建筑摄影 · 极简专辑封面',
  },
  {
    id: 'edge',
    label: '临界张力',
    english: 'Edge Tension',
    x: 0.85,
    y: 0.52,
    scale: 'monumental',
    note: '让庞大的主体主动逼近甚至被画框裁切，打破安全距离，制造即将冲破边界的锋利张力与先锋感。',
    references: '先锋戏剧海报 · Leica 街拍裁切 · 现代时尚杂志跨页',
  },
  {
    id: 'awkward',
    label: '失衡尴尬带',
    english: 'Anti-Pattern · Indecision',
    isAntiPattern: true,
    x: 0.43,
    y: 0.41,
    scale: 'balanced',
    note: '反例对照：偏离中心一点点却又不够果断，既失去了对称的庄严，又没形成偏心的呼吸——大脑会本能地觉得“像没对齐”。',
    references: '随手拖拽的 PPT 封面 · 犹豫不决的半偏排版',
  },
];

export interface LiveSpatialDiagnosis {
  zoneName: string;
  emotion: string;
  negativeSpacePct: number;
  explanation: string;
}

export function analyzeComposition(
  x: number,
  y: number,
  scale: SubjectScale
): LiveSpatialDiagnosis {
  const negativeSpacePct = scale === 'tiny' ? 91 : scale === 'balanced' ? 76 : 54;

  const dxCenter = Math.abs(x - 0.5);
  const dyCenter = Math.abs(y - 0.5);
  const nearEdge = x < 0.19 || x > 0.81 || y < 0.2 || y > 0.82;

  // Check golden / thirds anchor proximity
  const nearThirdX = Math.abs(x - 0.36) < 0.085 || Math.abs(x - 0.64) < 0.085;
  const nearThirdY = Math.abs(y - 0.38) < 0.1 || Math.abs(y - 0.62) < 0.1 || Math.abs(y - 0.5) < 0.09;

  if (scale === 'tiny' && !nearEdge && (dxCenter > 0.08 || y > 0.6)) {
    return {
      zoneName: '巨空孤寂态',
      emotion: '浩瀚 · 静谧 · 尺度敬畏',
      negativeSpacePct,
      explanation: '极小的主体与大片空白形成强烈比例反差，留白本身化作可感知的空间重量。',
    };
  }

  if (dxCenter < 0.045 && dyCenter < 0.06) {
    return {
      zoneName: '绝对中轴区',
      emotion: '庄严 · 笃定 · 仪式感',
      negativeSpacePct,
      explanation: '左右完全均衡，视觉引力归零，适合绝对聚焦于单一器物或核心声明。',
    };
  }

  if (nearEdge) {
    return {
      zoneName: '画框临界带',
      emotion: '锋利 · 冲突 · 破框张力',
      negativeSpacePct,
      explanation: '主体逼近边界产生强烈的心理挤压与悬念，常用于需要强记忆点的先锋视觉。',
    };
  }

  if (dxCenter >= 0.045 && dxCenter < 0.11) {
    return {
      zoneName: '犹豫尴尬带',
      emotion: '微歪 · 失衡 · 像没对齐',
      negativeSpacePct,
      explanation: '离中轴太近却又没对准——人眼会误以为是排版失误。要么彻底归中，要么果断推到三分点。',
    };
  }

  if (nearThirdX && nearThirdY) {
    return {
      zoneName: '黄金叙事点',
      emotion: '从容 · 呼吸 · 自然流动',
      negativeSpacePct,
      explanation: '主体与大片负空间达成优雅的动态平衡，视线既有落点又有留白余韵。',
    };
  }

  return {
    zoneName: '自由非对称区',
    emotion: '流动 · 探索 · 开放构图',
    negativeSpacePct,
    explanation: '打破对称惯性后，试着继续拉远或贴近边界，观察心理张力在哪个临界点突然增强。',
  };
}

export type AspectRatioId = '1:1' | '4:3' | '16:9' | '2.39:1';

export interface AspectRatioSpec {
  id: AspectRatioId;
  label: string;
  ratio: number;
  tag: string;
  summary: string;
  usage: string;
}

export const ASPECT_RATIOS: AspectRatioSpec[] = [
  {
    id: '1:1',
    label: '1 : 1 · 方形凝视',
    ratio: 1,
    tag: '唱片封面 · 静物凝视',
    summary:
      '上下左右绝对等长，视线被向心锁死在画面中央的孤立对象上——最适合表达纯粹器物、徽章与静态沉思。',
    usage: '黑胶封面 · 独立组件卡片 · 器物特写',
  },
  {
    id: '4:3',
    label: '4 : 3 · 古典秩序',
    ratio: 4 / 3,
    tag: '中画幅胶片 · 人文肖像',
    summary:
      '接近人眼自然阅读画框的古典比例，既保留呼吸感又不过分张扬，自带沉静、克制、经久耐看的画册气质。',
    usage: '建筑画册 · 纪实摄影 · 产品细节展图',
  },
  {
    id: '16:9',
    label: '16 : 9 · 现代视窗',
    ratio: 16 / 9,
    tag: '数字屏幕 · 平衡叙事',
    summary:
      '当代显示器的默认语言，在横向环境展开与主体细节之间取得温和折中，但若不刻意留白也最容易流于平庸。',
    usage: '桌面剧场 · 产品演示视频 · 现代展示页',
  },
  {
    id: '2.39:1',
    label: '2.39 : 1 · 史诗宽银幕',
    ratio: 2.39,
    tag: '变形宽银幕 · 电影空镜',
    summary:
      '上下黑边压低垂直视域，强制把水平地平线无限拉宽——同一个物体瞬间获得辽阔、孤独、时间凝固的史诗感。',
    usage: '电影级首屏 Hero · 品牌宣言开场 · 空间叙事封面',
  },
];
