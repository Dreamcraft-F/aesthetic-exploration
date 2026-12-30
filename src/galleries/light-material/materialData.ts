export type MaterialId = 'obsidian' | 'crystal' | 'ceramic' | 'metal' | 'plastic';

export interface MaterialSpec {
  id: MaterialId;
  index: number;
  label: string;
  english: string;
  isAntiPattern?: boolean;
  opticsEssence: string;
  metrics: Array<{ k: string; v: string }>;
  references: string;
}

export const MATERIALS: MaterialSpec[] = [
  {
    id: 'obsidian',
    index: 0,
    label: '黑曜石',
    english: 'Obsidian',
    opticsEssence:
      '极低粗糙度让正面吸光沉静，只在掠射边缘（菲涅尔角）亮起一缕锐利刀锋高光——高级暗色从不靠死黑，而靠边缘光。',
    metrics: [
      { k: '粗糙度', v: '0.09 · 镜面克制' },
      { k: '高光特征', v: '菲涅尔掠射锐边' },
      { k: '情绪', v: '冷冽 · 精密 · 沉稳' },
    ],
    references: '黑曜石雕塑 · Leica 黑漆机身 · 顶级暗色界面',
  },
  {
    id: 'crystal',
    index: 1,
    label: '光学水晶',
    english: 'Frosted Crystal',
    opticsEssence:
      '真实折射弯曲背后光线，叠加磨砂微散射与内部焦散柔光——真正的毛玻璃有光学厚度，而不是廉价的一层半透明发雾。',
    metrics: [
      { k: '折射率', v: '1.48 · 光学透射' },
      { k: '高光特征', v: '边缘色散 + 内散射' },
      { k: '情绪', v: '通透 · 轻盈 · 呼吸感' },
    ],
    references: '磨砂光学玻璃 · 建筑透光砖 · 空间亚克力层',
  },
  {
    id: 'ceramic',
    index: 2,
    label: '哑光陶土',
    english: 'Matte Ceramic',
    opticsEssence:
      '高粗糙度消除一切刺眼反光，光线像被柔软包裹进微粒表面（Oren-Nayar 漫反射），阴影边界如素描般柔和过渡。',
    metrics: [
      { k: '粗糙度', v: '0.88 · 纯漫反射' },
      { k: '高光特征', v: '零刺眼反光 · 微粒肌理' },
      { k: '情绪', v: '温润 · 静谧 · 建筑感' },
    ],
    references: '安藤忠雄清水混凝土 · 素烧陶石 · Dieter Rams 哑光机身',
  },
  {
    id: 'metal',
    index: 3,
    label: '拉丝金属',
    english: 'Brushed Metal',
    opticsEssence:
      '微米级拉丝纹路把点状高光拉成垂直于纹理的丝绸光带（各向异性反射），并忠实映出周围环境的明暗节奏。',
    metrics: [
      { k: '金属度', v: '0.94 · 各向异性' },
      { k: '高光特征', v: '丝绸状拉丝流光' },
      { k: '情绪', v: '工业精密 · 永恒感' },
    ],
    references: 'Braun 阳极铝面板 · MacBook 机身 · 精密机械表壳',
  },
  {
    id: 'plastic',
    index: 4,
    label: '廉价塑料',
    english: 'Anti-Pattern · Plastic',
    isAntiPattern: true,
    opticsEssence:
      '反例对照：高饱和死色 + 泛白发硬的塑料高光斑 + 过强环境光抹平阴影层次——大多数让人觉得“廉价”的界面，本质都在模仿塑料。',
    metrics: [
      { k: '粗糙度', v: '0.32 · 浑浊油光' },
      { k: '高光特征', v: '廉价白斑 · 暗部发灰' },
      { k: '情绪', v: '轻浮 · 玩具感 · 疲倦' },
    ],
    references: '默认高饱和按钮 · 滥用纯白高光卡片 · 缺乏阴影层次的套壳页',
  },
];

export type LightingMoodId = 'flat' | 'rembrandt' | 'rim' | 'zenith';

export interface LightingMood {
  id: LightingMoodId;
  index: number;
  label: string;
  english: string;
  summary: string;
  ratio: string;
  keyPos: [number, number, number];
  keyColor: [number, number, number];
  keyIntensity: number;
  ambient: number;
  rimIntensity: number;
  shadowStrength: number;
  spotTightness: number;
}

export const LIGHTING_MOODS: LightingMood[] = [
  {
    id: 'flat',
    index: 0,
    label: '平光 · 后台感',
    english: 'Flat Front Fill',
    summary:
      '正面均匀打亮、高环境补光、几乎消灭阴影——信息一目了然，但体积感与情绪彻底蒸发，像一张证件照或传统管理后台。',
    ratio: '光比 1.2 : 1 · 无戏剧起伏',
    keyPos: [0.3, 0.7, 3.6],
    keyColor: [0.96, 0.97, 1.0],
    keyIntensity: 0.95,
    ambient: 0.52,
    rimIntensity: 0.05,
    shadowStrength: 0.22,
    spotTightness: 0.0,
  },
  {
    id: 'rembrandt',
    index: 1,
    label: '伦勃朗 · 电影叙事',
    english: 'Rembrandt 45° Key',
    summary:
      '45° 侧上方暖金主光雕塑出清晰明暗交界线，暗部保留冷调微弱补光——瞬间赋予几何体厚重的雕塑体积与叙事张力。',
    ratio: '光比 6 : 1 · 经典戏剧雕塑感',
    keyPos: [-2.3, 2.0, 1.8],
    keyColor: [1.0, 0.87, 0.7],
    keyIntensity: 1.55,
    ambient: 0.11,
    rimIntensity: 0.35,
    shadowStrength: 0.94,
    spotTightness: 0.18,
  },
  {
    id: 'rim',
    index: 2,
    label: '逆光 · 极简轮廓',
    english: 'Backlit Silhouette',
    summary:
      '主体退入克制的沉静暗面，仅用一圈背后逆光勾勒出最纯粹的几何轮廓与修长投影——极致克制，充满悬念与仪式感。',
    ratio: '光比 12 : 1 · 极简轮廓主义',
    keyPos: [0.4, 1.2, -2.2],
    keyColor: [1.0, 0.83, 0.62],
    keyIntensity: 1.35,
    ambient: 0.045,
    rimIntensity: 1.65,
    shadowStrength: 0.96,
    spotTightness: 0.25,
  },
  {
    id: 'zenith',
    index: 3,
    label: '顶光 · 建筑神性',
    english: 'Zenith Oculus',
    summary:
      '一束收束的天窗顶光从穹顶垂直倾泻，只照亮雕塑顶部弧面与脚下地面，四周自然隐入沉静暗影——如安藤忠雄的光之教堂。',
    ratio: '光比 9 : 1 · 垂直空间沉思',
    keyPos: [0.05, 3.3, 0.35],
    keyColor: [0.98, 0.94, 0.88],
    keyIntensity: 1.85,
    ambient: 0.06,
    rimIntensity: 0.18,
    shadowStrength: 0.95,
    spotTightness: 0.72,
  },
];
