import type { Destination } from "../types";

export type DestinationKind = "country" | "region" | "city" | "spot";

export interface KindInfo {
  kind: DestinationKind;
  label: string;
  /** Short context line, e.g. "中国 · 西藏" */
  context: string;
}

const COUNTRY_NAMES = new Set([
  "意大利", "法国", "瑞士", "新西兰", "澳大利亚", "日本", "韩国", "泰国",
  "新加坡", "马来西亚", "印度尼西亚", "英国", "德国", "西班牙", "葡萄牙",
  "土耳其", "冰岛", "挪威", "芬兰", "希腊", "埃及", "摩洛哥", "美国", "加拿大",
]);

// 省 / 自治区 / 岛屿 / 大区域
const REGION_NAMES = new Set([
  "北海道", "甘肃", "青海", "新疆", "西藏", "台湾", "云南", "四川", "海南",
  "内蒙古", "广西", "宁夏", "川西", "滇西北", "巴厘岛", "普吉岛", "济州岛",
]);

const SPOT_HINTS = [
  "·", "湖", "山", "峡", "寺", "宫", "窟", "沟", "岛礁", "礁", "古镇", "古城",
  "大本营", "天门", "错", "村", "公路", "大洋路", "盐湖", "雪山", "冰川",
  "瀑布", "沙漠", "丹霞", "泉", "九份",
];

// 名字带「岛/湖/山」但其实是区域或城市的例外，先于景点判断
const NOT_SPOT = new Set(["巴厘岛", "普吉岛", "济州岛", "香格里拉"]);

const SPOT_ID_HINTS = ["dest-namtso"];

const PROVINCE_BY_PLACE: Record<string, string> = {
  纳木错: "西藏", 羊卓雍措: "西藏", 珠峰大本营: "西藏", 拉萨: "西藏", 林芝: "西藏",
  茶卡盐湖: "青海", 青海湖: "青海", 鸣沙山月牙泉: "甘肃", 张掖七彩丹霞: "甘肃",
  敦煌: "甘肃", 禾木村: "新疆", 喀纳斯: "新疆", 赛里木湖: "新疆", 乌鲁木齐: "新疆",
  梅里雪山: "云南", 香格里拉: "云南", 丽江: "云南", 泸沽湖: "云南 / 四川",
  少女峰: "瑞士", 大洋路: "澳大利亚", 大堡礁: "澳大利亚",
  米尔福德峡湾: "新西兰", 特卡波湖: "新西兰", 圣米歇尔山: "法国",
  多洛米蒂: "意大利", 卡帕多奇亚: "土耳其", 九份: "台湾",
};

const COUNTRY_ZH: Record<string, string> = {
  CN: "中国", JP: "日本", KR: "韩国", TH: "泰国", SG: "新加坡", MY: "马来西亚",
  ID: "印度尼西亚", GB: "英国", FR: "法国", IT: "意大利", CH: "瑞士", TR: "土耳其",
  AU: "澳大利亚", NZ: "新西兰", TW: "中国台湾",
};

export function getKindInfo(destination: Destination): KindInfo {
  const name = destination.name.trim();
  const head = name.split("·")[0].trim();
  const countryZh = COUNTRY_ZH[destination.countryCode] || "";

  if (COUNTRY_NAMES.has(name)) {
    return { kind: "country", label: "国家", context: "多城联游 · 按入境枢纽比价" };
  }
  if (REGION_NAMES.has(name)) {
    return {
      kind: "region",
      label: "地区",
      context: countryZh ? `${countryZh} · 大区域` : "大区域",
    };
  }
  const isSpot =
    SPOT_ID_HINTS.includes(destination.id) ||
    (!NOT_SPOT.has(name) &&
      (SPOT_HINTS.some((hint) => name.includes(hint)) ||
        Boolean(destination.airportNote && /[①→]/.test(destination.airportNote))));
  if (isSpot) {
    const province = PROVINCE_BY_PLACE[head] || PROVINCE_BY_PLACE[name];
    const place = [countryZh, province].filter(Boolean).join(" · ");
    return {
      kind: "spot",
      label: "景点",
      context: place ? `${place} · 落地后接驳` : "落地后接驳前往",
    };
  }
  const province = PROVINCE_BY_PLACE[name];
  return {
    kind: "city",
    label: "城市",
    context: [countryZh, province && province !== countryZh ? province : ""]
      .filter(Boolean)
      .join(" · "),
  };
}
