export type ClicheId = 'gen1-neon' | 'gen2-serif' | 'dogma';

export interface ClicheSpec {
  id: ClicheId;
  label: string;
  era: string;
  diagnosis: string;
  tells: string[];
  remedy: string;
}

export const CLICHES: ClicheSpec[] = [
  {
    id: 'gen1-neon',
    label: '一代 AI 味 · 紫粉霓虹',
    era: '2023–2024 · SaaS 套壳泛滥期',
    diagnosis:
      '大模型对“现代科技感”的初代统计均值：深蓝紫渐变、霓虹发光边框、居中大字配三列特性卡片和满屏营销徽章。看第一眼像模板，看第二眼只想关闭页面。',
    tells: ['紫粉 / 青蓝高饱和渐变底', '霓虹发光边框 + 营销胶囊角标', '三列空洞文字卡片替代真实器物'],
    remedy: '砍掉所有营销角标与荧光装饰，用纯单色暗厅和真实光学质感的唯一主角撑起画面。',
  },
  {
    id: 'gen2-serif',
    label: '二代 AI 味 · 暖米纸伪杂志',
    era: '2025–2026 · 伪精致审美泛滥期',
    diagnosis:
      '反叛紫粉霓虹之后诞生的最新一代 AI 模板：统一暖米纸底色 + 超大衬线体抒情口号 + 陶土红按钮。乍看温柔体面，实则千篇一律、毫无产品自身的物理性格。',
    tells: ['千篇一律的暖米纸 + 衬线大标题', '空洞抒情副标题（“重新定义静谧之美”）', '不管什么产品都硬套杂志画册皮囊'],
    remedy: '停止给工具强行贴“文艺画册”标签，让视觉气质忠实于物体本身的光学、精度与真实结构。',
  },
  {
    id: 'dogma',
    label: '冰冷教条 · 过度克制',
    era: '极简主义的另一种陷阱',
    diagnosis:
      '把“克制与正确”当成唯一美德后，抽干了所有光影、温度与视觉层次——画面虽然干净整齐，却冰冷得像一张税务申报单或医院走廊。',
    tells: ['极度平均的灰白黑，失去主次焦点', '拒绝一切光影温度与器物呼吸', '只有理性秩序，没有让人停留的记忆点'],
    remedy: '秩序是底座而非终点——在 90% 的冷静架构里，果断保留 10% 有温度的光学焦点与材质质感。',
  },
];

export type EraId = 'bauhaus' | 'swiss' | 'braun' | 'memphis' | 'muji' | 'contemporary';

export interface DesignEraSpec {
  id: EraId;
  year: string;
  label: string;
  english: string;
  rebelledAgainst: string;
  legacy: string;
  masters: string;
}

export const DESIGN_ERAS: DesignEraSpec[] = [
  {
    id: 'bauhaus',
    year: '1919',
    label: '1919 · 包豪斯',
    english: 'Bauhaus · Weimar & Dessau',
    rebelledAgainst: '反叛 19 世纪繁复雕花与贵族装饰主义，宣告“形式追随功能”。',
    legacy: '用红黄蓝三原色与圆、方、三角几何原语奠定了整个现代平面与工业设计的底层语法。',
    masters: '瓦尔特·格罗皮乌斯 · 康定斯基 · 莫霍利-纳吉',
  },
  {
    id: 'swiss',
    year: '1957',
    label: '1957 · 瑞士网格',
    english: 'International Typographic Style',
    rebelledAgainst: '反叛战后混乱无序的商业广告，追求如数学般客观、精准的视觉传达。',
    legacy: '发明了非对称数学网格、Helvetica 无衬线字体体系与极端字号对比——至今统治现代排版。',
    masters: '约瑟夫·米勒-布罗克曼 · 阿明·霍夫曼 · 马克斯·米丁格',
  },
  {
    id: 'braun',
    year: '1961',
    label: '1961 · 博朗工业',
    english: 'Braun · Less, but Better',
    rebelledAgainst: '反叛把收音机伪装成木头家具的虚伪消费主义，主张“诚实呈现机械与功能”。',
    legacy: '哑光中性机身 + 唯一功能色点缀 + “少即更好”十诫，直接孕育了乔纳森·艾维时代的 Apple 硬件美学。',
    masters: '迪特·拉姆斯（Dieter Rams） · 汉斯·古格洛特',
  },
  {
    id: 'memphis',
    year: '1981',
    label: '1981 · 孟菲斯反叛',
    english: 'Memphis Group · Milan',
    rebelledAgainst: '猛烈炮轰极简功能主义沦为“冰冷无趣的正确教条”，把情绪、幽默与冲撞拉回设计舞台。',
    legacy: '大胆的撞色、波浪线、硬边几何拼贴——正是今天新粗野主义、潮玩与先锋小组件美学的精神源头。',
    masters: '埃托雷·索特萨斯（Ettore Sottsass） · 米歇尔·德·卢奇',
  },
  {
    id: 'muji',
    year: '2000s',
    label: '2000s · 东方空容器',
    english: 'Emptiness · Japanese Minimalism',
    rebelledAgainst: '反叛西方过度张扬的“品牌符号崇拜”，提出“无印”并非简陋，而是容纳万物的空容器。',
    legacy: '把“留白”从单纯的视觉排版升维为心理与空间的呼吸哲学——不替用户做多余定义。',
    masters: '原研哉（Kenya Hara） · 深泽直人 · 田中一光',
  },
  {
    id: 'contemporary',
    year: '2020s',
    label: '2020s · 当代数字器物',
    english: 'Spatial & Physical Digital Craft',
    rebelledAgainst: '反叛扁平套壳网页与泛滥的 AI 模板味，把真实光学、微积分曲率与牛顿物理重新带回屏幕。',
    legacy: '不再把软件当成静态文档，而是用实时光影、G2 超椭圆、阻尼弹簧与克制留白雕琢有生命力的数字器物。',
    masters: '当代空间计算 · 独立硬件与数字工艺浪潮',
  },
];
