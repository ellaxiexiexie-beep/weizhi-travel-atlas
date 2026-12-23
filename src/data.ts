import type {
  ChapterRecord,
  MemoryMoment,
  SceneRecord,
  SourceRecord,
} from "./types";

export const XIAOHONGSHU_URL =
  "https://www.xiaohongshu.com/user/profile/6898955e000000002802a069";

export const sources: SourceRecord[] = [
  {
    id: "baike",
    title: "《后会友期》节目公开资料",
    url: "https://baike.baidu.com/item/%E5%90%8E%E4%BC%9A%E5%8F%8B%E6%9C%9F/67857240",
    verifiedAt: "2026-11-18",
  },
  {
    id: "mango-search",
    title: "芒果TV 站内节目检索",
    url: "https://www.mgtv.com/search/?q=%E5%90%8E%E4%BC%9A%E5%8F%8B%E6%9C%9F",
    verifiedAt: "2026-11-18",
  },
];

const zhangyeScenes: SceneRecord[] = [
  {
    id: "zhangye-baers",
    chapterId: "zhangye",
    title: "巴尔斯圣山下的第一站",
    description:
      "节目把张掖的高山景观带进这段友情旅程。路线灵感从这里开始，但交通、住宿与具体游览方式不作节目同款承诺。",
    evidenceStatus: "confirmed",
    episodeLabel: "节目已公开",
    sourceIds: ["baike", "mango-search"],
    image: "/images/zhangye-canyon.jpg",
  },
  {
    id: "zhangye-cliff-house",
    chapterId: "zhangye",
    title: "悬崖小屋，把行李放下",
    description:
      "“悬崖小屋”是节目公开过的张掖场景关键词。这里记录的是场景线索，不是对某家民宿或酒店的推荐。",
    evidenceStatus: "confirmed",
    episodeLabel: "节目已公开",
    sourceIds: ["baike", "mango-search"],
  },
  {
    id: "zhangye-desert-altitude",
    chapterId: "zhangye",
    title: "沙漠越野与雪山攀登",
    description:
      "同一站里同时出现沙漠越野与雪山攀登，构成张掖段强烈的场景反差。具体项目、时间与开放情况需另行向当地官方渠道确认。",
    evidenceStatus: "confirmed",
    episodeLabel: "节目已公开",
    sourceIds: ["baike", "mango-search"],
  },
  {
    id: "zhangye-scale",
    chapterId: "zhangye",
    title: "友情天秤上的那一幕",
    description:
      "“友情天秤”是张掖段被公开讨论的名场面。留在这里的是一份关系命题，不是可以被复制打卡的固定装置。",
    evidenceStatus: "confirmed",
    episodeLabel: "节目已公开",
    sourceIds: ["baike", "mango-search"],
  },
];

const lhasaScenes: SceneRecord[] = [
  {
    id: "lhasa-train",
    chapterId: "lhasa",
    title: "一起坐火车，向拉萨去",
    description:
      "节目第4期公开了朋友们一同乘火车前往拉萨的行程线索。车次、铺位、出发时间与站点安排均不在此处推测。",
    evidenceStatus: "confirmed",
    episodeLabel: "第4期 · 公开信息",
    sourceIds: ["baike", "mango-search"],
    image: "/images/train-to-lhasa.jpg",
  },
  {
    id: "lhasa-after-arrival",
    chapterId: "lhasa",
    title: "抵达拉萨之后",
    description:
      "节目尚未完整公开拉萨段的地点与行程。这里只保留一页空白，等正片继续说。",
    evidenceStatus: "pending",
    sourceIds: [],
  },
];

const bomiScenes: SceneRecord[] = [
  {
    id: "bomi-routes",
    chapterId: "bomi",
    title: "波密段的路线与名场面",
    description:
      "节目已公开路线包含波密，但具体到访点与体验项目仍待后续更新。我们不用一张想象中的行程表填满它。",
    evidenceStatus: "pending",
    sourceIds: [],
  },
];

const nyingchiScenes: SceneRecord[] = [
  {
    id: "nyingchi-routes",
    chapterId: "nyingchi",
    title: "林芝段的路线与名场面",
    description:
      "节目已公开路线包含林芝，更细的到访顺序与地点尚未完整释出。追更后再补上这一段。",
    evidenceStatus: "pending",
    sourceIds: [],
  },
];

export const chapters: ChapterRecord[] = [
  {
    id: "zhangye",
    order: "01",
    name: "张掖",
    englishName: "ZHANGYE",
    journeyLabel: "行程第 1 站",
    evidenceLabel: "4 个公开场景 · 期数待逐条确认",
    routeLabel: "高山、沙漠与关系的第一次称重",
    intro:
      "旅途从张掖展开。节目在这里留下高山、沙漠、悬崖小屋与友情天秤，也留下这趟高原旅程最鲜明的第一组反差。",
    storyTitle: "第一次，把友情放上天秤",
    story:
      "节目已经公开巴尔斯圣山、悬崖小屋、沙漠越野、雪山攀登和“友情天秤”这些张掖线索。它们共同组成了这段旅程的第一组反差：刚刚离开熟悉生活的人，先在沙漠与雪山之间重新认识彼此。",
    storyFacts: [
      "巴尔斯圣山、悬崖小屋、沙漠越野与雪山攀登，均为节目公开场景线索。",
      "“友情天秤”是已被公开讨论的名场面，不代表现场留有可供打卡的固定装置。",
    ],
    visualCue: "一起抵达 · 风从山脊吹来",
    timelineNote:
      "节目尚未公开张掖段的逐日天数，因此本页以“第 1 站”呈现，不虚构第 1 天、第 2 天。",
    silhouette: "arrival",
    image: "/images/zhangye-canyon.jpg",
    imageAlt: "风蚀山体与荒野的路线意境图",
    mapPosition: { x: 16, y: 69 },
    scenes: zhangyeScenes,
  },
  {
    id: "lhasa",
    order: "02",
    name: "拉萨",
    englishName: "LHASA",
    journeyLabel: "行程第 2 站",
    evidenceLabel: "1 个公开场景 · 1 个明确期数",
    episodeLabel: "第 4 期 · 火车前往拉萨",
    routeLabel: "先坐一段很长的火车",
    intro:
      "火车向高原驶去，朋友之间的距离也被重新摆放。拉萨段目前只补充节目已经明确公开的内容，其余继续留白。",
    storyTitle: "同一节车厢，向高原去",
    story:
      "第 4 期公开了朋友们一同乘火车前往拉萨的行程线索。旅途被放进同一节移动的车厢里，窗外的风景不断变化，人与人之间的距离也有了被重新摆放的空间。",
    storyFacts: [
      "第 4 期公开了朋友一同乘火车前往拉萨的行程线索。",
      "车次、铺位、出发时间与沿途站点均未公开，本页不作推测。",
    ],
    visualCue: "同一节车厢 · 向高原去",
    timelineNote:
      "“前往拉萨的火车”对应第 4 期已公开线索；抵达后的逐日安排仍待正片补充。",
    silhouette: "train",
    image: "/images/lhasa-atmosphere.jpg",
    imageAlt: "高原湖泊与远山的路线意境图",
    mapPosition: { x: 43, y: 43 },
    scenes: lhasaScenes,
  },
  {
    id: "bomi",
    order: "03",
    name: "波密",
    englishName: "BOMI",
    journeyLabel: "行程第 3 站",
    evidenceLabel: "公开站序已确认 · 细节待更新",
    routeLabel: "把下一段路交给山谷",
    intro:
      "波密已经出现在节目公开路线里，但尚未完整展开。这里先收起对“同款”的想象，等节目更新后再写下确定发生的事。",
    storyTitle: "山谷里，正片还没说完",
    story:
      "波密已经进入节目公开路线，但具体到访点、体验项目与当天发生的故事还没有完整释出。这一页暂时留白，不拿想象中的景点清单替节目补写剧情。",
    storyFacts: [
      "节目公开路线包含波密。",
      "具体到访点、体验项目与逐日安排仍待正片更新。",
    ],
    visualCue: "下一段路 · 交给山谷",
    timelineNote:
      "本站只确认节目公开路线中的站序，不把尚未释出的地点与故事写成“同款行程”。",
    silhouette: "valley",
    image: "/images/bomi-valley.jpg",
    imageAlt: "森林山谷与云层的路线意境图",
    mapPosition: { x: 69, y: 31 },
    scenes: bomiScenes,
  },
  {
    id: "nyingchi",
    order: "04",
    name: "林芝",
    englishName: "NYINGCHI",
    journeyLabel: "行程第 4 站",
    evidenceLabel: "公开站序已确认 · 细节待更新",
    routeLabel: "终点之前，还有一段追更",
    intro:
      "林芝是公开路线中的最后一站。等节目把这段故事讲完，我们再把地点、片段与可出发的灵感补全。",
    storyTitle: "最后一站，等故事抵达",
    story:
      "林芝是当前公开路线中的最后一站。节目还没有把这里的地点与故事说完整，所以我们只把终点保留在路线上，不急着替它写下结论。",
    storyFacts: [
      "林芝是当前公开路线中的最后一站。",
      "更细的到访顺序、地点与故事仍待节目更新。",
    ],
    visualCue: "走向终点 · 等故事抵达",
    timelineNote:
      "本站按节目公开站序呈现；逐日天数与具体玩法尚未公开，等待后续正片补充。",
    silhouette: "walking",
    image: "/images/nyingchi-forest.jpg",
    imageAlt: "高原森林与山间光线的路线意境图",
    mapPosition: { x: 88, y: 55 },
    scenes: nyingchiScenes,
  },
];

export const scenes: SceneRecord[] = chapters.flatMap(
  (chapter) => chapter.scenes,
);

export const memoryMoments: MemoryMoment[] = [
  {
    sceneId: "zhangye-scale",
    note: "一段关系，如何被放到天秤上衡量。",
  },
  {
    sceneId: "zhangye-desert-altitude",
    note: "沙漠的失重，与雪山的向上。",
  },
  {
    sceneId: "zhangye-cliff-house",
    note: "抵达之后，先把行李放下。",
  },
  {
    sceneId: "lhasa-train",
    note: "去拉萨的路，先从同一节车厢开始。",
  },
];

export const confirmedScenes = scenes.filter(
  (scene) => scene.evidenceStatus === "confirmed",
);

export const sourceMap = new Map(
  sources.map((source) => [source.id, source] as const),
);

export function getSource(sourceId: string): SourceRecord | undefined {
  return sourceMap.get(sourceId);
}

export function getScene(sceneId: string): SceneRecord {
  const scene = scenes.find((item) => item.id === sceneId);
  if (!scene) {
    throw new Error(`Unknown scene: ${sceneId}`);
  }
  return scene;
}

function validateContent(): void {
  const sceneIds = new Set<string>();

  for (const scene of scenes) {
    if (sceneIds.has(scene.id)) {
      throw new Error(`Duplicate scene id: ${scene.id}`);
    }
    sceneIds.add(scene.id);

    if (scene.evidenceStatus === "confirmed" && scene.sourceIds.length === 0) {
      throw new Error(`Confirmed scene needs a source: ${scene.id}`);
    }

    if (
      scene.evidenceStatus === "pending" &&
      (scene.image || scene.episodeLabel)
    ) {
      throw new Error(`Pending scene contains confirmed-only metadata: ${scene.id}`);
    }

    for (const sourceId of scene.sourceIds) {
      if (!sourceMap.has(sourceId)) {
        throw new Error(`Unknown source ${sourceId} on ${scene.id}`);
      }
    }
  }

  for (const moment of memoryMoments) {
    if (!sceneIds.has(moment.sceneId)) {
      throw new Error(`Unknown memory moment scene: ${moment.sceneId}`);
    }
  }
}

validateContent();
