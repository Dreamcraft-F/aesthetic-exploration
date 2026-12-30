export type GalleryId = 'light' | 'composition' | 'physics' | 'form' | 'taste';

export interface GalleryMeta {
  id: GalleryId;
  num: string;
  navLabel: string;
  title: string;
  lead: string;
  status: 'ready' | 'upcoming';
  previewPoints: Array<{ title: string; detail: string }>;
}

export const GALLERIES: GalleryMeta[] = [
  {
    id: 'light',
    num: '01',
    navLabel: '光影',
    title: '光、影与材质',
    lead: '同样一块几何体，光决定它的情绪，表面物理决定它的尊严。',
    status: 'ready',
    previewPoints: [],
  },
  {
    id: 'composition',
    num: '02',
    navLabel: '构图',
    title: '构图、比例与张力',
    lead: '电影画幅、建筑留白与视觉重心——把同一件物体放到空间不同位置，感受瞬间成立的戏剧感。',
    status: 'ready',
    previewPoints: [
      {
        title: '对称的庄严 vs 偏心的张力',
        detail: '直接拖动画布中的抽象主体，体验静谧仪式感与动态呼吸感的临界线。',
      },
      {
        title: '留白的重量',
        detail: '留白不是没画完的空白，而是让主体产生尺度和沉默压力的物理场。',
      },
      {
        title: '电影画幅与视觉裁切',
        detail: '对比 1:1、16:9 与 2.39:1 宽银幕如何改变同一画面的叙事气质。',
      },
    ],
  },
  {
    id: 'physics',
    num: '03',
    navLabel: '生命力',
    title: '物理动感与生命力',
    lead: '为什么有些交互像冰冷的代码位移，有些像现实世界里长出来的生命？',
    status: 'ready',
    previewPoints: [
      {
        title: '惯性与阻尼场',
        detail: '亲手拨弄 60fps 物理玩具，感受匀速塑料感与真实质量回弹的天壤之别。',
      },
      {
        title: '磁吸与阻力边界',
        detail: '体验橡皮筋越界阻尼、吸附停靠与微震反馈如何建立“有分寸的手感”。',
      },
      {
        title: '呼吸节律',
        detail: '观察环境共生体如何以接近人类静息呼吸的频率保持克制的在场感。',
      },
    ],
  },
  {
    id: 'form',
    num: '04',
    navLabel: '形态',
    title: '形态与隐喻',
    lead: '打破“软件 = 矩形窗口与表格”的默认惯性，重新想象信息在空间中的物理形态。',
    status: 'ready',
    previewPoints: [
      {
        title: '脱离矩形框',
        detail: '把同一组状态与控制，从常规窗口拆解为边缘光体、实体器物与空间轨道。',
      },
      {
        title: '气质同源，形态各异',
        detail: '理解时间型功能与空间型功能为何需要长出各自最自然的物理隐喻。',
      },
      {
        title: '器物灵感档案',
        detail: '从博朗机身、黑胶唱机到现代桌面工具，拆解跨越媒介的形态巧思。',
      },
    ],
  },
  {
    id: 'taste',
    num: '05',
    navLabel: '品味',
    title: '品味与时代美学',
    lead: '看穿每一代泛滥模板的来龙去脉，从 1919 包豪斯到今天，看懂百年审美基因如何流淌。',
    status: 'ready',
    previewPoints: [
      {
        title: '经典流派对照画廊',
        detail: '以策展展品而非后台面板的形式，重访跨越 70 年的视觉流派坐标。',
      },
      {
        title: '时代俗套解剖',
        detail: '拆解为什么一个曾经高级的配方一旦被大面积模板化，就会迅速沦为审美噪音。',
      },
      {
        title: '导演否决权词典',
        detail: '沉淀属于你自己的审美锚点与禁用红线，直接赋能未来的产品与 AI 协作。',
      },
    ],
  },
];
