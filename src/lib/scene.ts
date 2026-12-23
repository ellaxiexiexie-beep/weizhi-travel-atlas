import type { Destination } from "../types";

export type AtlasSceneId =
  | "world-map"
  | "world-cruise"
  | "mountains"
  | "lake"
  | "ocean"
  | "sailboat";

type SceneMatch = {
  scene: AtlasSceneId;
  keywords: string[];
};

const sceneMatches: SceneMatch[] = [
  {
    scene: "lake",
    keywords: [
      "大理",
      "dali",
      "洱海",
      "泸沽湖",
      "lugu",
      "千岛湖",
      "qiandao",
      "日内瓦湖",
      "lake geneva",
      "贝加尔湖",
      "baikal",
      "班夫",
      "banff",
      "湖区",
      "lake",
      "lac",
      "湖泊",
    ],
  },
  {
    scene: "ocean",
    keywords: [
      "里斯本",
      "lisbon",
      "波尔图",
      "porto",
      "圣托里尼",
      "santorini",
      "杜布罗夫尼克",
      "dubrovnik",
      "斯普利特",
      "split",
      "阿马尔菲",
      "amalfi",
      "米科诺斯",
      "mykonos",
      "帆船",
      "航海",
      "sail",
      "港口",
    ],
  },
  {
    scene: "mountains",
    keywords: [
      "清迈",
      "chiang mai",
      "chiangmai",
      "京都",
      "kyoto",
      "山",
      "mountain",
      "alps",
      "阿尔卑斯",
      "雪山",
      "喜马拉雅",
      "himalaya",
      "加德满都",
      "kathmandu",
      "长野",
      "nagano",
      "箱根",
      "hakone",
      "张家界",
      "zhangjiajie",
      "香格里拉",
      "shangri-la",
    ],
  },
  {
    scene: "ocean",
    keywords: [
      "雷克雅未克",
      "reykjavik",
      "冰岛",
      "iceland",
      "三亚",
      "sanya",
      "冲绳",
      "okinawa",
      "巴厘",
      "bali",
      "马尔代夫",
      "maldives",
      "夏威夷",
      "hawaii",
      "普吉",
      "phuket",
      "宿务",
      "cebu",
      "巴拉望",
      "palawan",
      "大溪地",
      "tahiti",
      "科孚",
      "corfu",
      "科西嘉",
      "corsica",
      "海岛",
      "海岸",
      "ocean",
      "island",
    ],
  },
];

export const atlasSceneLabels: Record<AtlasSceneId, string> = {
  "world-map": "世界地图",
  "world-cruise": "世界巡航",
  mountains: "山脉",
  lake: "湖泊",
  ocean: "海洋",
  sailboat: "帆船",
};

function searchableText(
  destination: Pick<
    Destination,
    "name" | "englishName" | "countryCode" | "placeCode"
  >,
): string {
  return [
    destination.name,
    destination.englishName,
    destination.countryCode,
    destination.placeCode,
  ]
    .join(" ")
    .toLocaleLowerCase("en");
}

export function sceneForDestination(
  destination:
    | Pick<
        Destination,
        "name" | "englishName" | "countryCode" | "placeCode"
      >
    | null
    | undefined,
): AtlasSceneId {
  if (!destination) return "mountains";

  const text = searchableText(destination);
  const matchedScene = sceneMatches.find(({ keywords }) =>
    keywords.some((keyword) => text.includes(keyword)),
  );

  return matchedScene?.scene ?? "world-map";
}

export function openingSceneForDestinations(
  destinations: Destination[],
): AtlasSceneId {
  const featured =
    destinations.find((destination) => destination.status === "planned") ??
    destinations.find((destination) => destination.status === "wishlist") ??
    destinations[0];

  return featured ? sceneForDestination(featured) : "mountains";
}
