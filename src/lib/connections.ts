import type { Destination, TransitConnection } from "../types";

export interface ResolvedConnection {
  sourceId: string;
  targetId: string;
  target: Destination;
  mode: string;
  duration: string;
  note: string;
  distanceKm: number;
  isCustom: boolean;
}

export interface ConnectionPair {
  id: string;
  from: Destination;
  to: Destination;
  mode: string;
  duration: string;
  note: string;
  distanceKm: number;
  isCustom: boolean;
}

interface CuratedTransitRule {
  a: string[];
  b: string[];
  mode: string;
  duration: string;
  note: string;
}

const EARTH_RADIUS_KM = 6371;
const HANGZHOU_HOME = { lat: 30.2875, lng: 120.1536 };
const HOME_DIRECT_RADIUS_KM = 360;

export function distanceBetweenKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h))));
}

const CURATED_TRANSIT_RULES: CuratedTransitRule[] = [
  // Yunnan / Sichuan / Tibet
  {
    a: ["丽江", "lijiang", "ljg"],
    b: ["泸沽湖", "lugu lake", "nlh"],
    mode: "大巴 / 拼车",
    duration: "约 4 小时",
    note: "丽江客运站每天有直达泸沽湖的大巴，也可商务车拼车上门接送",
  },
  {
    a: ["丽江", "lijiang", "ljg"],
    b: ["大理", "dali", "dlu"],
    mode: "动车",
    duration: "约 2 小时",
    note: "丽江站与大理站之间每天多班动车直达，也可顺路自驾",
  },
  {
    a: ["丽江", "lijiang", "ljg"],
    b: ["香格里拉", "shangri-la", "dig"],
    mode: "动车 / 大巴",
    duration: "约 1.5 小时",
    note: "丽香铁路动车约 1.5 小时直达，沿途经虎跳峡；大巴约 3.5 小时",
  },
  {
    a: ["香格里拉", "shangri-la", "dig"],
    b: ["泸沽湖", "lugu lake", "nlh"],
    mode: "大巴 / 包车",
    duration: "约 5 小时",
    note: "串联雪山与高原湖泊，与丽江可组成滇西北经典环线",
  },
  {
    a: ["大理", "dali", "dlu"],
    b: ["香格里拉", "shangri-la", "dig"],
    mode: "动车",
    duration: "约 3.5 小时",
    note: "动车可经丽江直达香格里拉",
  },
  {
    a: ["香格里拉", "shangri-la", "dig"],
    b: ["稻城亚丁", "daocheng", "dcy"],
    mode: "包车 / 大巴",
    duration: "约 6 小时",
    note: "走乡城线或香稻公路直连，适合滇川联游",
  },
  {
    a: ["大理", "dali", "dlu"],
    b: ["昆明", "kunming", "kmg"],
    mode: "动车",
    duration: "约 2 小时",
    note: "昆明南/昆明站高频动车直达大理",
  },
  {
    a: ["大理", "dali", "dlu"],
    b: ["腾冲", "tengchong", "tcz"],
    mode: "大巴 / 自驾",
    duration: "约 4 小时",
    note: "经保山高速直达，适合滇西环线",
  },
  {
    a: ["腾冲", "tengchong", "tcz"],
    b: ["芒市", "mangshi", "lum"],
    mode: "大巴 / 拼车",
    duration: "约 2.5 小时",
    note: "城际大巴或拼车直连，适合滇西美食温泉联游",
  },
  {
    a: ["拉萨", "lhasa", "西藏", "tibet", "lxa"],
    b: ["纳木错", "圣象天门", "namtso"],
    mode: "包车 / 拼车 / 自驾",
    duration: "约 4.5—5 小时",
    note: "先飞拉萨休整 1—2 天适应高反，再经当雄翻越那根拉山口抵达纳木错北岸圣象天门",
  },
  {
    a: ["拉萨", "lhasa", "西藏", "tibet", "lxa"],
    b: ["林芝", "nyingchi", "lzy"],
    mode: "动车",
    duration: "约 3.5 小时",
    note: "拉林铁路复兴号沿雅鲁藏布江直达",
  },
  {
    a: ["青海", "qinghai", "青海湖", "xnn"],
    b: ["西藏", "tibet", "拉萨", "lhasa", "lxa"],
    mode: "青藏铁路 / 短途航班",
    duration: "列车约 21 小时 · 飞约 2.2 小时",
    note: "西宁乘青藏铁路穿可可西里直达拉萨，非常适合青藏联游",
  },
  {
    a: ["香格里拉", "shangri-la", "dig"],
    b: ["西藏", "tibet", "拉萨", "lhasa", "lxa"],
    mode: "滇藏线自驾 / 航班",
    duration: "直飞约 2 小时",
    note: "走 G214 滇藏线经梅里雪山与林芝进拉萨，或中转航班直达",
  },
  {
    a: ["成都", "chengdu", "tfu", "ctu"],
    b: ["重庆", "chongqing", "ckg"],
    mode: "高铁",
    duration: "约 1.5 小时",
    note: "成渝高铁高频发车，双城联游非常轻松",
  },
  {
    a: ["成都", "chengdu", "tfu", "ctu"],
    b: ["九寨沟", "jiuzhaigou", "jzh"],
    mode: "动车 + 接驳大巴",
    duration: "约 3.5 小时",
    note: "动车至黄龙九寨站后换乘景区直通大巴约 1.5 小时",
  },
  {
    a: ["成都", "chengdu", "tfu", "ctu"],
    b: ["四姑娘山", "siguniang"],
    mode: "大巴 / 拼车",
    duration: "约 4 小时",
    note: "茶店子客运站发车或市区拼车直达双桥沟",
  },
  // Xinjiang / Northwest
  {
    a: ["阿勒泰", "altay", "aat"],
    b: ["喀纳斯", "kanas", "kji"],
    mode: "大巴 / 包车",
    duration: "约 3.5 小时",
    note: "经布尔津前往喀纳斯与禾木，冬季建议四驱包车",
  },
  {
    a: ["伊犁", "ili", "yin"],
    b: ["赛里木湖", "sayram", "bpl"],
    mode: "大巴 / 自驾",
    duration: "约 2 小时",
    note: "过果子沟大桥直达，伊犁环线经典组合",
  },
  {
    a: ["敦煌", "dunhuang", "dnh"],
    b: ["张掖", "zhangye", "yzy"],
    mode: "动车 / 大巴",
    duration: "约 5 小时",
    note: "河西走廊联游，可乘火车经嘉峪关或包车串联",
  },
  {
    a: ["张掖", "zhangye", "yzy"],
    b: ["青海湖", "qinghai lake", "xnn"],
    mode: "包车 / 大巴",
    duration: "约 4.5 小时",
    note: "走祁连草原最美国道 227 线串联青甘大环线",
  },
  {
    a: ["甘肃", "gansu", "lhw", "dnh"],
    b: ["青海", "qinghai", "xnn"],
    mode: "高铁 / 包车走青甘环线",
    duration: "约 1.2—4.5 小时",
    note: "兰州与西宁高铁仅 1.2 小时，敦煌/张掖与青海湖适合直接走青甘大环线",
  },
  {
    a: ["新疆", "xinjiang"],
    b: ["乌鲁木齐", "urumqi"],
    mode: "疆内动车 / 短途航班",
    duration: "约 1—5 小时",
    note: "乌鲁木齐中转伊犁动车约 5 小时，飞阿勒泰/喀什约 1.2 小时",
  },
  // East / South / Northeast China & HK/MO/TW
  {
    a: ["厦门", "xiamen", "xmn"],
    b: ["泉州", "quanzhou", "jjn"],
    mode: "动车",
    duration: "约 30 分钟",
    note: "厦泉动车随买随走，闽南双城最顺路",
  },
  {
    a: ["景德镇", "jingdezhen", "jdz"],
    b: ["黄山", "huangshan", "txn"],
    mode: "高铁",
    duration: "约 1 小时",
    note: "杭昌高铁串联景德镇、婺源与黄山",
  },
  {
    a: ["青岛", "qingdao", "tao"],
    b: ["威海", "weihai", "weh"],
    mode: "动车",
    duration: "约 1.5 小时",
    note: "青荣城际动车直达，胶东半岛看海联游",
  },
  {
    a: ["长白山", "changbaishan", "nbs"],
    b: ["延吉", "yanji", "ynj"],
    mode: "高铁",
    duration: "约 1.5 小时",
    note: "敦白高铁直达，滑雪看天池后去延吉吃美食",
  },
  {
    a: ["三亚", "sanya", "syx"],
    b: ["万宁", "wanning"],
    mode: "高铁",
    duration: "约 1 小时",
    note: "海南环岛高铁直达万宁站或神州站",
  },
  {
    a: ["香港", "hong kong", "hkg"],
    b: ["澳门", "macau", "mfm"],
    mode: "金巴 / 渡轮",
    duration: "约 1 小时",
    note: "港珠澳大桥穿梭巴士或港澳码头喷射飞航",
  },
  {
    a: ["台北", "taipei", "tpe"],
    b: ["花莲", "hualien"],
    mode: "台铁",
    duration: "约 2 小时",
    note: "台北车站乘太鲁阁/普悠玛号沿太平洋东岸直达",
  },
  // Japan & Korea
  {
    a: ["京都", "kyoto"],
    b: ["大阪", "osaka"],
    mode: "电车 / 新干线",
    duration: "约 30—45 分钟",
    note: "JR 新快速约 30 分钟直达，关西默认同游",
  },
  {
    a: ["神户", "kobe"],
    b: ["大阪", "osaka"],
    mode: "电车",
    duration: "约 25 分钟",
    note: "JR 新快速或阪急/阪神电车从梅田直达三宫",
  },
  {
    a: ["神户", "kobe"],
    b: ["京都", "kyoto"],
    mode: "电车",
    duration: "约 55 分钟",
    note: "JR 新快速一线直达，京阪神最经典串联",
  },
  {
    a: ["东京", "tokyo", "hnd", "nrt"],
    b: ["镰仓", "kamakura"],
    mode: "电车",
    duration: "约 1 小时",
    note: "JR 横须贺线或小田急江之岛线直达",
  },
  {
    a: ["东京", "tokyo", "hnd", "nrt"],
    b: ["箱根", "hakone"],
    mode: "电车",
    duration: "约 1.5 小时",
    note: "新宿乘小田急浪漫特快直达箱根汤本",
  },
  {
    a: ["东京", "tokyo", "hnd", "nrt"],
    b: ["富士山", "fuji"],
    mode: "直达大巴 / 电车",
    duration: "约 2 小时",
    note: "新宿高速巴士或 JR 富士回游直达河口湖",
  },
  {
    a: ["镰仓", "kamakura"],
    b: ["箱根", "hakone"],
    mode: "电车",
    duration: "约 1.5 小时",
    note: "经藤泽/小田原换乘，湘南温泉顺路串游",
  },
  {
    a: ["首尔", "seoul", "icn"],
    b: ["釜山", "busan", "pus"],
    mode: "KTX 高铁",
    duration: "约 2.5 小时",
    note: "首尔站乘 KTX 高铁直达釜山站",
  },
  // Southeast Asia
  {
    a: ["新加坡", "singapore", "sin"],
    b: ["新山", "johor bahru", "jhb"],
    mode: "跨境巴士 / 接驳火车",
    duration: "约 45 分钟",
    note: "经兀兰关卡过柔新长堤，KTM 接驳火车 5 分钟过桥或乘 Causeway Link 跨境巴士",
  },
  {
    a: ["普吉岛", "phuket", "hkt"],
    b: ["甲米", "krabi", "kbv"],
    mode: "渡轮 / 车船联运",
    duration: "约 2.5 小时",
    note: "安达曼海跳岛轮渡或陆路大巴约 3 小时",
  },
  {
    a: ["亚庇", "kota kinabalu", "bki"],
    b: ["仙本那", "semporna", "twu"],
    mode: "短途航班 + 大巴",
    duration: "约 2 小时",
    note: "亚庇飞斗湖约 50 分钟，再乘接驳车 1 小时到仙本那码头",
  },
  // Europe
  {
    a: ["伦敦", "london", "lhr"],
    b: ["利兹", "leeds", "lba"],
    mode: "城际火车",
    duration: "约 2.2 小时",
    note: "伦敦国王十字车站（King's Cross）乘 LNER 高速列车直达利兹市中心",
  },
  {
    a: ["巴黎", "paris", "法国", "france", "cdg"],
    b: ["伦敦", "london", "lhr"],
    mode: "欧洲之星高铁",
    duration: "约 2.3 小时",
    note: "巴黎北站直达伦敦圣潘克拉斯，市中心对市中心",
  },
  {
    a: ["法国", "france", "巴黎", "paris", "cdg"],
    b: ["瑞士", "switzerland", "苏黎世", "zurich", "zrh"],
    mode: "TGV 跨境高铁",
    duration: "约 3—4 小时",
    note: "巴黎里昂站乘 TGV Lyria 直达日内瓦/巴塞尔/苏黎世，法瑞联游最顺路",
  },
  {
    a: ["瑞士", "switzerland", "苏黎世", "zurich", "zrh"],
    b: ["意大利", "italy", "罗马", "rome", "fco"],
    mode: "EuroCity 跨境列车",
    duration: "约 3.2 小时",
    note: "穿阿尔卑斯山脉直抵米兰，再接意大利红箭高铁南下佛罗伦萨与罗马",
  },
  {
    a: ["法国", "france", "巴黎", "paris", "cdg"],
    b: ["意大利", "italy", "罗马", "rome", "fco"],
    mode: "短途航班 / 跨境高铁",
    duration: "约 1.5—2 小时",
    note: "巴黎飞罗马/米兰约 1.5 小时，也可经瑞士乘铁路做「法瑞意」经典连线",
  },
  {
    a: ["尼斯", "nice", "nce"],
    b: ["普罗旺斯", "provence", "mrs"],
    mode: "火车 / 大巴",
    duration: "约 2.5 小时",
    note: "南法蔚蓝海岸与薰衣草花田顺路联游",
  },
  {
    a: ["罗马", "rome", "fco"],
    b: ["佛罗伦萨", "florence", "flr"],
    mode: "高铁",
    duration: "约 1.5 小时",
    note: "红箭/Italo 高铁直达市中心",
  },
  {
    a: ["佛罗伦萨", "florence", "flr"],
    b: ["威尼斯", "venice", "vce"],
    mode: "高铁",
    duration: "约 2 小时",
    note: "意大利高铁主干线直达圣露西亚站",
  },
  {
    a: ["佛罗伦萨", "florence", "flr"],
    b: ["五渔村", "cinque terre", "psa"],
    mode: "火车",
    duration: "约 2.5 小时",
    note: "经比萨或拉斯佩齐亚换乘区间火车直入五村",
  },
  {
    a: ["罗马", "rome", "fco"],
    b: ["阿马尔菲", "amalfi", "nap"],
    mode: "高铁 + 大巴/渡轮",
    duration: "约 2.5 小时",
    note: "高铁约 1 小时到那不勒斯，再乘海岸大巴或渡轮",
  },
  {
    a: ["米兰", "milan", "mxp"],
    b: ["威尼斯", "venice", "vce"],
    mode: "高铁",
    duration: "约 2.5 小时",
    note: "意北经典高铁线路直达",
  },
  {
    a: ["威尼斯", "venice", "vce"],
    b: ["多洛米蒂", "dolomites"],
    mode: "直达大巴 / 自驾",
    duration: "约 2.5 小时",
    note: "威尼斯机场或主岛有 Cortina Express 巴士直达山区",
  },
  {
    a: ["巴塞罗那", "barcelona", "bcn"],
    b: ["马德里", "madrid", "mad"],
    mode: "高铁",
    duration: "约 2.5 小时",
    note: "AVE / Iryo 高铁高频直达",
  },
  {
    a: ["里斯本", "lisbon", "lis"],
    b: ["波尔图", "porto", "opo"],
    mode: "火车",
    duration: "约 3 小时",
    note: "CP Alfa Pendular 城际快车直达",
  },
  {
    a: ["苏黎世", "zurich", "zrh"],
    b: ["因特拉肯", "interlaken"],
    mode: "火车",
    duration: "约 2 小时",
    note: "瑞士联邦铁路 SBB 经卢塞恩或伯尔尼直达",
  },
  {
    a: ["因特拉肯", "interlaken"],
    b: ["采尔马特", "zermatt"],
    mode: "火车",
    duration: "约 2.2 小时",
    note: "经施皮茨与菲斯普换乘冰川支线齿轮火车",
  },
  {
    a: ["维也纳", "vienna", "vie"],
    b: ["布达佩斯", "budapest", "bud"],
    mode: "火车",
    duration: "约 2.5 小时",
    note: "Railjet 国际列车直达多瑙河两岸",
  },
  {
    a: ["维也纳", "vienna", "vie"],
    b: ["布拉格", "prague", "prg"],
    mode: "火车 / 大巴",
    duration: "约 4 小时",
    note: "Railjet 列车或 RegioJet 舒适直达",
  },
  {
    a: ["维也纳", "vienna", "vie"],
    b: ["哈尔施塔特", "hallstatt", "szg"],
    mode: "火车 + 渡轮",
    duration: "约 3.5 小时",
    note: "乘火车至 Hallstatt 站后坐湖面摆渡船上镇",
  },
  {
    a: ["雅典", "athens", "ath"],
    b: ["圣托里尼", "santorini", "jtr"],
    mode: "渡轮 / 短途航班",
    duration: "45 分钟—5 小时",
    note: "快船约 5 小时看爱琴海，短途直飞约 45 分钟",
  },
  {
    a: ["皇后镇", "queenstown", "zqn"],
    b: ["特卡波湖", "tekapo", "chc"],
    mode: "大巴 / 自驾",
    duration: "约 3 小时",
    note: "沿南岛 8 号景观公路自驾或 InterCity 大巴直连",
  },
  {
    a: ["澳大利亚", "澳洲", "australia", "syd", "mel", "per", "bne"],
    b: ["新西兰", "new zealand", "akl", "zqn", "chc"],
    mode: "多枢纽直飞（SYD / MEL / BNE ↔ AKL / ZQN）",
    duration: "约 3—3.5 小时",
    note: "澳洲可优先比价墨尔本 MEL / 悉尼 SYD / 布里斯班 BNE / 珀斯 PER，直飞奥克兰或皇后镇最省转机时间",
  },
];

function matchesKeywords(destination: Destination, keywords: string[]): boolean {
  const haystack = [
    destination.name,
    destination.englishName,
    destination.placeCode,
  ]
    .join(" ")
    .toLowerCase();
  return keywords.some((kw) => haystack.includes(kw.toLowerCase()));
}

function findCuratedTransit(a: Destination, b: Destination): CuratedTransitRule | null {
  for (const rule of CURATED_TRANSIT_RULES) {
    const forward = matchesKeywords(a, rule.a) && matchesKeywords(b, rule.b);
    const reverse = matchesKeywords(a, rule.b) && matchesKeywords(b, rule.a);
    if (forward || reverse) return rule;
  }
  return null;
}

function findCustomConnection(
  source: Destination,
  target: Destination,
): TransitConnection | null {
  const direct = source.connections?.find((c) => c.targetId === target.id);
  if (direct) return direct;
  const reverse = target.connections?.find((c) => c.targetId === source.id);
  if (reverse) return reverse;
  return null;
}

function fallbackTransitByDistance(
  distanceKm: number,
  sameCountry: boolean,
): { mode: string; duration: string; note: string } | null {
  if (distanceKm > 520) return null;
  if (!sameCountry && distanceKm > 360) return null;
  if (distanceKm <= 120) {
    return {
      mode: "大巴 / 自驾",
      duration: `直线约 ${distanceKm} km`,
      note: "距离很近，适合大巴、包车或自驾顺路一起玩",
    };
  }
  if (distanceKm <= 320) {
    return {
      mode: "动车 / 大巴",
      duration: `直线约 ${distanceKm} km`,
      note: "适合安排在同一趟行程中，可乘城际列车或大巴衔接",
    };
  }
  return {
    mode: "高铁 / 城际列车",
    duration: `直线约 ${distanceKm} km`,
    note: "区域内顺路联游，建议高铁或短途航班串联",
  };
}

export function resolveConnectionsFor(
  destination: Destination,
  allDestinations: Destination[],
): ResolvedConnection[] {
  const list: ResolvedConnection[] = [];
  for (const other of allDestinations) {
    if (other.id === destination.id) continue;
    const distanceKm = distanceBetweenKm(
      destination.coordinates,
      other.coordinates,
    );
    const custom = findCustomConnection(destination, other);
    if (custom) {
      list.push({
        sourceId: destination.id,
        targetId: other.id,
        target: other,
        mode: custom.mode || "大巴",
        duration: custom.duration || "",
        note: custom.note || "",
        distanceKm,
        isCustom: true,
      });
      continue;
    }

    const curated = findCuratedTransit(destination, other);
    if (curated) {
      list.push({
        sourceId: destination.id,
        targetId: other.id,
        target: other,
        mode: curated.mode,
        duration: curated.duration,
        note: curated.note,
        distanceKm,
        isCustom: false,
      });
      continue;
    }

    const bothNearHome =
      distanceBetweenKm(destination.coordinates, HANGZHOU_HOME) <=
        HOME_DIRECT_RADIUS_KM &&
      distanceBetweenKm(other.coordinates, HANGZHOU_HOME) <=
        HOME_DIRECT_RADIUS_KM;
    if (bothNearHome) continue;

    const sameCountry =
      Boolean(destination.countryCode) &&
      destination.countryCode === other.countryCode;
    const fallback = fallbackTransitByDistance(distanceKm, sameCountry);
    if (fallback) {
      list.push({
        sourceId: destination.id,
        targetId: other.id,
        target: other,
        mode: fallback.mode,
        duration: fallback.duration,
        note: fallback.note,
        distanceKm,
        isCustom: false,
      });
    }
  }
  return list.sort((a, b) => Number(b.isCustom) - Number(a.isCustom) || a.distanceKm - b.distanceKm);
}

export function resolveAllConnectionPairs(
  destinations: Destination[],
): ConnectionPair[] {
  const seen = new Set<string>();
  const pairs: ConnectionPair[] = [];

  for (const source of destinations) {
    const connections = resolveConnectionsFor(source, destinations);
    for (const conn of connections) {
      const pairKey = [source.id, conn.targetId].sort().join("::");
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      pairs.push({
        id: pairKey,
        from: source,
        to: conn.target,
        mode: conn.mode,
        duration: conn.duration,
        note: conn.note,
        distanceKm: conn.distanceKm,
        isCustom: conn.isCustom,
      });
    }
  }

  return pairs;
}

export function formatTransitBadge(
  mode: string,
  duration?: string,
): string {
  return duration ? `${mode} · ${duration}` : mode;
}
