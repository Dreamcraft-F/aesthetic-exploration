export type TimeFormId = 'railway' | 'flip' | 'sundial' | 'hourglass';

export interface TimeFormSpec {
  id: TimeFormId;
  label: string;
  english: string;
  hint: string;
  essence: string;
  metrics: Array<{ k: string; v: string }>;
  references: string;
}

export const TIME_FORMS: TimeFormSpec[] = [
  {
    id: 'railway',
    label: '瑞士铁路钟 · 机械秩序',
    english: 'Swiss SBB Railway Clock · 1944',
    hint: '拖动表盘拨动时间，观察红点秒针在 12 点处的经典 1.5 秒停顿',
    essence:
      '为了让人在百米外的站台一眼读清时间，Hans Hilfiker 删掉所有数字，只留粗细悬殊的刻度条与一抹铁路信号红圆点——纯粹为视觉效率而生的经典器物。',
    metrics: [
      { k: '信息编码', v: '几何长度与粗细层级' },
      { k: '视觉焦点', v: '唯一信号红秒针圆点' },
      { k: '时间观', v: '绝对精确 · 公共秩序' },
    ],
    references: '瑞士国家铁路 SBB · Mondaine 腕表 · 经典极简仪表',
  },
  {
    id: 'flip',
    label: '机械翻页 · 工业诚实',
    english: 'Solari / Braun Split-Flap · 1960s',
    hint: '点击或上下拖动翻动时间叶片，感受实体机械的切分与份量',
    essence:
      '把连续的时间切分成一块块带折痕的哑光叶片。中缝的物理阴影与机械翻转动作，让抽象的“一分钟”拥有了看得见、听得见的实体重量。',
    metrics: [
      { k: '信息编码', v: '离散实体翻页卡片' },
      { k: '材质肌理', v: '哑光炭黑叶 + 金属转轴' },
      { k: '时间观', v: '诚实机械 · 步进节奏' },
    ],
    references: 'Solari Udine 机场翻页屏 · Braun DN 40 · 复古机械钟',
  },
  {
    id: 'sundial',
    label: '建筑日晷 · 光影时间',
    english: 'Architectural Sundial · Light as Data',
    hint: '左右拖动天空太阳轨迹，从清晨冷蓝划过正午直照到黄昏长影',
    essence:
      '没有一根指针，也没有一个数字。只靠石柱投射在素石庭院上的影子角度、长短与色温，就把一天 24 小时的流逝转化为震撼的空间情绪。',
    metrics: [
      { k: '信息编码', v: '投影角度 · 长度 · 色温' },
      { k: '材质肌理', v: '素石庭院 · 自然天光' },
      { k: '时间观', v: '自然节律 · 空间诗意' },
    ],
    references: '安藤忠雄建筑阴影 · 古典天文日晷 · 空间环境叙事',
  },
  {
    id: 'hourglass',
    label: '重力沙漏 · 流体感知',
    english: 'Kinetic Sandglass · Organic Flow',
    hint: '点击画布翻转沙漏，看物理沙粒在重力下倾泻堆积',
    essence:
      '放弃“现在几点几分”的精确焦虑，只让你直观感受“还剩多少”与“流逝本身”。几百颗真实受力堆积的微粒，赋予时间以肉眼可见的生命重量。',
    metrics: [
      { k: '信息编码', v: '粒子存量与流动速率' },
      { k: '物理机制', v: '重力下落 · 堆叠摩擦' },
      { k: '时间观', v: '专注当下 · 感性流逝' },
    ],
    references: '古典玻璃沙漏 · 专注计时器 · 有机交互粒子',
  },
];

export type CurvatureModeId = 'sharp' | 'circle' | 'squircle';

export interface CurvatureModeSpec {
  id: CurvatureModeId;
  label: string;
  tag: string;
  summary: string;
}

export const CURVATURE_MODES: CurvatureModeSpec[] = [
  {
    id: 'sharp',
    label: '直角 · G0 位置连续',
    tag: 'G0 CONTINUITY · 刀锋折断',
    summary:
      '两条直线在顶点 90° 硬折，曲率瞬间跳变至无穷大——锐利、冷静、带有强烈的建筑刀锋与印刷品张力，但毫无亲和缓冲。',
  },
  {
    id: 'circle',
    label: '标准圆角 · G1 切线连续',
    tag: 'G1 CONTINUITY · 隐形断崖',
    summary:
      '普通 CSS border-radius 的本质是“直线突然拼接一段正圆弧”。观察金色曲率梳：在切点处曲率从 0 瞬间阶跃跳起——所以反光掠过表面时总有一丝生硬折痕。',
  },
  {
    id: 'squircle',
    label: '超椭圆 Squircle · G2 曲率连续',
    tag: 'G2 CONTINUITY · 汽车 A 级曲面',
    summary:
      'Apple 图标与豪华汽车车身的秘密：曲率从直线 0 开始如丝绸般连续爬升再平滑回落。看曲率梳与掠过高光——整条轮廓毫无断裂感，浑然天成。',
  },
];
