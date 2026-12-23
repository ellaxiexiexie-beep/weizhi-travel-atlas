import type { Destination } from "../types";

export type SeasonProfile =
  | { kind: "year-round" }
  | { kind: "seasonal"; bestMonths: number[]; experience: string }
  | { kind: "unknown" };

interface SeasonRule {
  keywords: string[];
  profile: SeasonProfile;
}

const yearRoundKeywords = [
  "新加坡",
  "singapore",
  "曼谷",
  "bangkok",
  "吉隆坡",
  "kuala lumpur",
  "香港",
  "hong kong",
  "澳门",
  "macau",
  "悉尼",
  "sydney",
  "墨尔本",
  "melbourne",
  "洛杉矶",
  "los angeles",
  "旧金山",
  "san francisco",
];

const seasonalRules: SeasonRule[] = [
  {
    keywords: ["泸沽湖", "lugu lake", "luguhu"],
    profile: {
      kind: "seasonal",
      bestMonths: [11, 12, 1, 2],
      experience: "薄雾漫湖，游客较少",
    },
  },
  {
    keywords: ["大理", "dali", "洱海", "erhai"],
    profile: {
      kind: "seasonal",
      bestMonths: [3, 4, 5, 9, 10, 11],
      experience: "春秋风清，湖畔日光最舒服",
    },
  },
  {
    keywords: ["京都", "kyoto"],
    profile: {
      kind: "seasonal",
      bestMonths: [3, 4, 10, 11],
      experience: "樱花与红叶把古都推到最好的光线里",
    },
  },
  {
    keywords: ["东京", "tokyo"],
    profile: {
      kind: "seasonal",
      bestMonths: [3, 4, 10, 11],
      experience: "春天看花，深秋看银杏与清透天色",
    },
  },
  {
    keywords: ["冰岛", "iceland", "雷克雅未克", "reykjavik"],
    profile: {
      kind: "seasonal",
      bestMonths: [6, 7, 8, 9],
      experience: "极昼、荒原与瀑布同时进入最好状态",
    },
  },
  {
    keywords: ["巴厘岛", "bali", "巴厘"],
    profile: {
      kind: "seasonal",
      bestMonths: [4, 5, 6, 7, 8, 9],
      experience: "旱季海风稳定，适合在海岸与稻田之间慢行",
    },
  },
  {
    keywords: ["三亚", "sanya"],
    profile: {
      kind: "seasonal",
      bestMonths: [10, 11, 12, 1, 2, 3],
      experience: "避开盛夏湿热，冬季海温与日光更舒服",
    },
  },
  {
    keywords: ["清迈", "chiang mai", "chiangmai"],
    profile: {
      kind: "seasonal",
      bestMonths: [11, 12, 1, 2],
      experience: "凉季空气清透，山林与古城都更从容",
    },
  },
  {
    keywords: ["北海道", "hokkaido", "札幌", "sapporo"],
    profile: {
      kind: "seasonal",
      bestMonths: [1, 2, 6, 7, 8, 12],
      experience: "冬季看雪，夏季看花与清凉山海",
    },
  },
  {
    keywords: ["香格里拉", "shangri-la", "迪庆"],
    profile: {
      kind: "seasonal",
      bestMonths: [5, 6, 9, 10],
      experience: "春夏杜鹃草甸，深秋红叶狼毒花与雪山最通透",
    },
  },
  {
    keywords: ["伊斯坦布尔", "istanbul", "土耳其", "turkey"],
    profile: {
      kind: "seasonal",
      bestMonths: [4, 5, 9, 10],
      experience: "春秋温暖晴朗，海峡日光与老城漫步最舒服",
    },
  },
  {
    keywords: ["意大利", "italy", "罗马", "rome", "佛罗伦萨", "威尼斯"],
    profile: {
      kind: "seasonal",
      bestMonths: [4, 5, 9, 10],
      experience: "避开盛夏酷暑，春秋适合古城、海岸与托斯卡纳",
    },
  },
  {
    keywords: ["法国", "france", "巴黎", "paris", "尼斯", "普罗旺斯"],
    profile: {
      kind: "seasonal",
      bestMonths: [5, 6, 9, 10],
      experience: "晚春初夏与初秋，巴黎街景与南法光线都正好",
    },
  },
  {
    keywords: ["瑞士", "switzerland", "苏黎世", "因特拉肯", "采尔马特"],
    profile: {
      kind: "seasonal",
      bestMonths: [6, 7, 8, 9, 12, 1, 2],
      experience: "夏秋适合湖泊草甸徒步，冬季适合雪山与冰川列车",
    },
  },
  {
    keywords: ["甘肃", "gansu", "敦煌", "张掖", "兰州"],
    profile: {
      kind: "seasonal",
      bestMonths: [5, 6, 9, 10],
      experience: "避开盛夏酷热，河西走廊与金秋胡杨最出片",
    },
  },
  {
    keywords: ["青海", "qinghai", "青海湖", "西宁", "茶卡"],
    profile: {
      kind: "seasonal",
      bestMonths: [6, 7, 8, 9],
      experience: "盛夏油菜花与高原蓝湖进入一年中最佳窗口",
    },
  },
  {
    keywords: ["新疆", "xinjiang", "伊犁", "喀纳斯", "阿勒泰", "乌鲁木齐"],
    profile: {
      kind: "seasonal",
      bestMonths: [6, 7, 8, 9, 10],
      experience: "6—8 月看伊犁草原花海，9—10 月看北疆喀纳斯金秋",
    },
  },
  {
    keywords: ["纳木错", "圣象天门", "namtso"],
    profile: {
      kind: "seasonal",
      bestMonths: [5, 6, 9, 10],
      experience: "5—6 月初解冻湖水澄澈，9—10 月晴朗通透看雪山倒影，避开冬季封山大雪",
    },
  },
  {
    keywords: ["西藏", "tibet", "拉萨", "lhasa", "林芝", "nyingchi"],
    profile: {
      kind: "seasonal",
      bestMonths: [4, 5, 6, 9, 10],
      experience: "避开盛夏雨季与严冬，春秋看林芝桃花与通透雪山圣湖",
    },
  },
  {
    keywords: ["新西兰", "new zealand", "皇后镇", "奥克兰", "南岛"],
    profile: {
      kind: "seasonal",
      bestMonths: [11, 12, 1, 2, 3, 4],
      experience: "南半球反季春夏与金秋，雪山冰川湖与星空都在最佳状态",
    },
  },
  {
    keywords: ["澳大利亚", "澳洲", "australia", "大洋路", "塔斯马尼亚"],
    profile: {
      kind: "seasonal",
      bestMonths: [9, 10, 11, 3, 4, 5],
      experience: "南半球春秋气候宜人，适合东海岸、大洋路与塔斯马尼亚",
    },
  },
  {
    keywords: ["台湾", "taiwan", "台北", "taipei", "花莲", "垦丁"],
    profile: {
      kind: "seasonal",
      bestMonths: [10, 11, 12, 3, 4],
      experience: "避开盛夏台风湿热，秋冬暖阳与初春环岛看海最舒服",
    },
  },
];

function destinationText(
  destination: Pick<Destination, "name" | "englishName" | "placeCode">,
): string {
  return [destination.name, destination.englishName, destination.placeCode]
    .join(" ")
    .toLocaleLowerCase("en");
}

function hasKeyword(text: string, keyword: string): boolean {
  return text.includes(keyword.toLocaleLowerCase("en"));
}

export function inferSeason(
  destination: Pick<
    Destination,
    | "name"
    | "englishName"
    | "placeCode"
    | "recommendedMonths"
    | "seasonNote"
  >,
): SeasonProfile {
  const text = destinationText(destination);

  const rule = seasonalRules.find(({ keywords }) =>
    keywords.some((keyword) => hasKeyword(text, keyword)),
  );
  if (rule) return structuredClone(rule.profile);

  if (yearRoundKeywords.some((keyword) => hasKeyword(text, keyword))) {
    return { kind: "year-round" };
  }

  // Legacy records may still carry editor-entered months. Read them once so
  // existing atlases do not lose context, but never turn missing data into
  // "year-round".
  const legacyMonths = [...new Set(destination.recommendedMonths)]
    .filter((month) => Number.isInteger(month) && month >= 1 && month <= 12)
    .sort((a, b) => a - b);
  if (legacyMonths.length > 0) {
    return {
      kind: "seasonal",
      bestMonths: legacyMonths,
      experience:
        destination.seasonNote.trim() || "旧旅行档案中记录的最佳月份",
    };
  }

  return { kind: "unknown" };
}

export function isRecommendedMonth(
  profile: SeasonProfile,
  month: number,
): boolean {
  if (profile.kind === "year-round") return true;
  return profile.kind === "seasonal" && profile.bestMonths.includes(month);
}

export function seasonMonthLabel(profile: SeasonProfile): string {
  if (profile.kind === "year-round") return "全年皆宜";
  if (profile.kind === "unknown") return "暂未判断";

  const months = [...new Set(profile.bestMonths)].filter(
    (month) => Number.isInteger(month) && month >= 1 && month <= 12,
  );
  if (months.length === 0) return "暂未判断";

  const groups: number[][] = [];
  months.forEach((month) => {
    const group = groups.at(-1);
    const previous = group?.at(-1);
    if (previous === month - 1) {
      group!.push(month);
    } else {
      groups.push([month]);
    }
  });

  const startGroup = groups.find((group) => group[0] === 1);
  const endGroup = groups.find((group) => group.at(-1) === 12);
  if (startGroup && endGroup && startGroup !== endGroup) {
    const wrapped = [...endGroup, ...startGroup];
    for (let index = groups.length - 1; index >= 0; index -= 1) {
      if (groups[index] === startGroup || groups[index] === endGroup) {
        groups.splice(index, 1);
      }
    }
    groups.push(wrapped);
  }

  return groups
    .map((group) => {
      return group.length === 1
        ? `${group[0]} 月`
        : `${group[0]}—${group.at(-1)} 月`;
    })
    .join("、");
}

export function seasonTypeLabel(profile: SeasonProfile): string {
  if (profile.kind === "year-round") return "四季型";
  if (profile.kind === "seasonal") return "强季节型";
  return "资料待补充";
}

export function seasonExperience(profile: SeasonProfile): string {
  if (profile.kind === "year-round") return "没有明显的淡旺季门槛，全年都可以安排";
  if (profile.kind === "seasonal") return profile.experience;
  return "目的地属性还不足以判断最佳旅行窗口";
}
