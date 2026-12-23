import type {
  AirportPriceComparison,
  Destination,
  FlightSnapshot,
} from "../types";

export interface ValueAirportOption {
  code: string;
  city: string;
  airportName: string;
  tag: string;
  note: string;
  recommendedValue?: boolean;
}

interface RegionAirportProfile {
  match: (destination: Destination) => boolean;
  label: string;
  airports: ValueAirportOption[];
}

function haystackFor(destination: Destination): string {
  return [
    destination.name,
    destination.englishName,
    destination.countryCode,
    destination.placeCode,
  ]
    .join(" ")
    .toLowerCase();
}

const REGION_PROFILES: RegionAirportProfile[] = [
  {
    match: (d) =>
      d.countryCode === "AU" ||
      haystackFor(d).includes("澳大利亚") ||
      haystackFor(d).includes("澳洲") ||
      haystackFor(d).includes("australia"),
    label: "澳洲多城优惠入境机场",
    airports: [
      {
        code: "MEL",
        city: "墨尔本",
        airportName: "墨尔本图拉马林国际机场",
        tag: "常年更省",
        note: "杭州/上海往返航司竞争最激烈，常比悉尼更低，适合大洋路与东南环线",
        recommendedValue: true,
      },
      {
        code: "SYD",
        city: "悉尼",
        airportName: "悉尼金斯福德·史密斯国际机场",
        tag: "直飞最多",
        note: "澳洲最大门户，直飞与中转时刻最密集，接驳新西兰也最方便",
      },
      {
        code: "PER",
        city: "珀斯",
        airportName: "珀斯国际机场",
        tag: "距亚洲最近",
        note: "经吉隆坡/新加坡中转常出超低价，西澳粉红湖与自驾门户",
        recommendedValue: true,
      },
      {
        code: "BNE",
        city: "布里斯班",
        airportName: "布里斯班国际机场",
        tag: "昆士兰门户",
        note: "近黄金海岸与大堡礁，淡季常有特价直飞",
      },
    ],
  },
  {
    match: (d) =>
      d.countryCode === "NZ" ||
      haystackFor(d).includes("新西兰") ||
      haystackFor(d).includes("new zealand"),
    label: "新西兰南北岛入境机场",
    airports: [
      {
        code: "AKL",
        city: "奥克兰",
        airportName: "奥克兰国际机场",
        tag: "常年最省",
        note: "杭州/上海直飞主力门户，国际段价格通常最低，可衔接南岛内陆航班",
        recommendedValue: true,
      },
      {
        code: "CHC",
        city: "基督城",
        airportName: "基督城国际机场",
        tag: "直抵南岛",
        note: "省去北岛转机时间，直接开启特卡波湖与皇后镇自驾环线",
      },
      {
        code: "ZQN",
        city: "皇后镇",
        airportName: "皇后镇国际机场",
        tag: "澳洲直飞顺路",
        note: "从悉尼/墨尔本直飞仅约 3 小时，适合澳新联游不走回头路",
      },
    ],
  },
  {
    match: (d) =>
      d.countryCode === "IT" ||
      haystackFor(d).includes("意大利") ||
      haystackFor(d).includes("italy"),
    label: "意大利多枢纽优惠机场",
    airports: [
      {
        code: "MXP",
        city: "米兰",
        airportName: "米兰马尔彭萨国际机场",
        tag: "常年更省",
        note: "江浙沪出发常比罗马更低，且乘跨境列车 3.2h 直连瑞士",
        recommendedValue: true,
      },
      {
        code: "FCO",
        city: "罗马",
        airportName: "罗马菲乌米奇诺国际机场",
        tag: "主枢纽",
        note: "航班密集，适合罗马—佛罗伦萨—威尼斯经典线",
      },
      {
        code: "VCE",
        city: "威尼斯",
        airportName: "威尼斯马可波罗国际机场",
        tag: "意北顺路",
        note: "适合直抵威尼斯与多洛米蒂山区，可做罗马进、威尼斯出开口程",
      },
    ],
  },
  {
    match: (d) =>
      d.countryCode === "FR" ||
      haystackFor(d).includes("法国") ||
      haystackFor(d).includes("france"),
    label: "法国南北入境机场",
    airports: [
      {
        code: "CDG",
        city: "巴黎",
        airportName: "巴黎戴高乐国际机场",
        tag: "航线最全",
        note: "中国往返班次最多，TGV 高铁可直达瑞士与伦敦",
        recommendedValue: true,
      },
      {
        code: "NCE",
        city: "尼斯",
        airportName: "尼斯蔚蓝海岸机场",
        tag: "南法门户",
        note: "直抵蔚蓝海岸与普罗旺斯，省去巴黎往返高铁",
      },
    ],
  },
  {
    match: (d) =>
      d.countryCode === "CH" ||
      haystackFor(d).includes("瑞士") ||
      haystackFor(d).includes("switzerland"),
    label: "瑞士及周边省钱机场",
    airports: [
      {
        code: "ZRH",
        city: "苏黎世",
        airportName: "苏黎世国际机场",
        tag: "主枢纽",
        note: "机场地下直通 SBB 瑞士铁路，去因特拉肯/卢塞恩最顺畅",
        recommendedValue: true,
      },
      {
        code: "GVA",
        city: "日内瓦",
        airportName: "日内瓦国际机场",
        tag: "法瑞联游",
        note: "邻近法国安纳西与霞慕尼，法瑞连线时常有好价",
      },
      {
        code: "MXP",
        city: "米兰（跨境借道）",
        airportName: "米兰马尔彭萨国际机场",
        tag: "旺季省钱",
        note: "旺季直飞瑞士偏贵时，飞米兰转 EuroCity 列车约 3.2h 入瑞常省 ¥1,000+",
        recommendedValue: true,
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("新疆") ||
      haystackFor(d).includes("xinjiang") ||
      d.placeCode === "YIN",
    label: "新疆多城省钱机场",
    airports: [
      {
        code: "URC",
        city: "乌鲁木齐",
        airportName: "乌鲁木齐地窝堡国际机场",
        tag: "常年最省",
        note: "杭州直飞班次最多，通常比直飞伊宁便宜 ¥1,500+，再转疆内动车/短飞",
        recommendedValue: true,
      },
      {
        code: "YIN",
        city: "伊宁",
        airportName: "伊宁机场",
        tag: "直抵伊犁",
        note: "直入那拉提与赛里木湖，省去乌鲁木齐 5 小时火车",
      },
      {
        code: "KHG",
        city: "喀什",
        airportName: "喀什徕宁国际机场",
        tag: "南疆门户",
        note: "适合帕米尔高原与喀什古城人文线",
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("甘肃") || haystackFor(d).includes("gansu"),
    label: "甘肃河西走廊多机场",
    airports: [
      {
        code: "LHW",
        city: "兰州",
        airportName: "兰州中川国际机场",
        tag: "常年最省",
        note: "往返机票常低至千元以内，高铁 1.2h 直连西宁走青甘环线",
        recommendedValue: true,
      },
      {
        code: "DNH",
        city: "敦煌",
        airportName: "敦煌莫高国际机场",
        tag: "直抵莫高窟",
        note: "可做兰州进、敦煌出不走回头路",
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("青海") || haystackFor(d).includes("qinghai"),
    label: "青海及高铁借道省钱机场",
    airports: [
      {
        code: "XNN",
        city: "西宁",
        airportName: "西宁曹家堡国际机场",
        tag: "直达省会",
        note: "青海湖与茶卡盐湖最近门户",
      },
      {
        code: "LHW",
        city: "兰州（高铁借道）",
        airportName: "兰州中川国际机场",
        tag: "旺季省一半",
        note: "杭州飞兰州常比飞西宁便宜很多，下机转高铁约 1.2 小时直达西宁",
        recommendedValue: true,
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("泸沽湖") || d.placeCode === "NLH",
    label: "泸沽湖推荐省钱机场",
    airports: [
      {
        code: "LJG",
        city: "丽江（转大巴）",
        airportName: "丽江三义国际机场",
        tag: "航班多且省钱",
        note: "杭州直飞航班多、常年低价，落地换大巴/拼车约 4 小时到湖边",
        recommendedValue: true,
      },
      {
        code: "NLH",
        city: "宁蒗泸沽湖",
        airportName: "宁蒗泸沽湖机场",
        tag: "距湖最近",
        note: "距湖区仅约 1 小时车程，但直飞班次极少",
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("西藏") ||
      haystackFor(d).includes("拉萨") ||
      d.placeCode === "LXA",
    label: "进藏推荐中转与机场",
    airports: [
      {
        code: "LXA",
        city: "拉萨",
        airportName: "拉萨贡嘎国际机场",
        tag: "西藏主门户",
        note: "航班最全，建议经成都/重庆联程常比直飞更低",
        recommendedValue: true,
      },
      {
        code: "LZY",
        city: "林芝",
        airportName: "林芝米林机场",
        tag: "低海拔缓高反",
        note: "海拔约 2950 米更易适应，再乘拉林复兴号 3.5h 进拉萨",
      },
    ],
  },
  {
    match: (d) =>
      haystackFor(d).includes("北海道") || haystackFor(d).includes("hokkaido"),
    label: "北海道多机场参考",
    airports: [
      {
        code: "CTS",
        city: "札幌",
        airportName: "札幌新千岁国际机场",
        tag: "常年最省",
        note: "杭州/上海直飞班次最多，辐射小樽/富良野/洞爷湖",
        recommendedValue: true,
      },
      {
        code: "HKD",
        city: "函馆",
        airportName: "函馆机场",
        tag: "道南开口程",
        note: "适合札幌进、函馆出玩道南夜景不折返",
      },
    ],
  },
  {
    match: (d) =>
      d.countryCode === "TW" ||
      haystackFor(d).includes("台湾") ||
      haystackFor(d).includes("taiwan"),
    label: "台湾南北进出机场",
    airports: [
      {
        code: "TPE",
        city: "台北桃园",
        airportName: "台北桃园国际机场",
        tag: "直飞最省",
        note: "杭州萧山直飞班次密、价格常年最优惠",
        recommendedValue: true,
      },
      {
        code: "KHH",
        city: "高雄",
        airportName: "高雄小港国际机场",
        tag: "南进北出",
        note: "去垦丁/台南可做高雄进、台北出环岛",
      },
    ],
  },
];

export function getRecommendedAirports(
  destination: Destination,
): { label: string; airports: ValueAirportOption[] } | null {
  for (const profile of REGION_PROFILES) {
    if (profile.match(destination)) {
      return {
        label: profile.label,
        airports: profile.airports,
      };
    }
  }
  return null;
}

export function mergeAirportComparisons(
  destination: Destination,
  snapshot: FlightSnapshot | undefined,
): Array<ValueAirportOption & { livePriceCny: number | null; liveDate: string | null }> {
  const profile = getRecommendedAirports(destination);
  if (!profile) return [];

  const comparisonMap = new Map<string, AirportPriceComparison>();
  for (const item of snapshot?.airportComparisons ?? []) {
    comparisonMap.set(item.code.toUpperCase(), item);
  }

  // Include current tracked primary airport live fare from snapshot options if available
  const lowestCurrent =
    snapshot?.options && snapshot.options.length > 0
      ? snapshot.options.reduce((min, opt) =>
          opt.priceCny < min.priceCny ? opt : min,
        )
      : null;

  return profile.airports
    .map((airport) => {
      const compared = comparisonMap.get(airport.code.toUpperCase());
      const isPrimary =
        airport.code.toUpperCase() === destination.placeCode.toUpperCase();
      const livePriceCny =
        compared?.priceCny ??
        (isPrimary && lowestCurrent ? lowestCurrent.priceCny : null);
      const liveDate =
        compared?.departureDate ??
        (isPrimary && lowestCurrent ? lowestCurrent.departureDate : null);
      return {
        ...airport,
        livePriceCny,
        liveDate,
      };
    })
    .sort((a, b) => {
      if (a.livePriceCny != null && b.livePriceCny != null) {
        return a.livePriceCny - b.livePriceCny;
      }
      if (a.livePriceCny != null) return -1;
      if (b.livePriceCny != null) return 1;
      return Number(Boolean(b.recommendedValue)) - Number(Boolean(a.recommendedValue));
    });
}
