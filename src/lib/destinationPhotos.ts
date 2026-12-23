import type { Destination } from "../types";

export interface DestinationVisual {
  photoUrl: string | null;
  fallbackGradient: string;
  tagline: string;
}

const PHOTO_ENTRIES: Array<{
  slug: string;
  keywords: string[];
  tagline: string;
  gradient: string;
}> = [
  {
    slug: "hokkaido",
    keywords: ["北海道", "hokkaido", "cts", "sapporo"],
    tagline: "雪国电车与北国牧场",
    gradient: "linear-gradient(135deg, #2b5c8a 0%, #7ab0d8 52%, #e6f2fa 100%)",
  },
  {
    slug: "switzerland",
    keywords: ["瑞士", "switzerland", "zrh", "zurich", "interlaken"],
    tagline: "阿尔卑斯雪峰与冰川列车",
    gradient: "linear-gradient(135deg, #1b4d7c 0%, #5b9ac4 55%, #d6eaf6 100%)",
  },
  {
    slug: "new-zealand",
    keywords: ["新西兰", "new zealand", "akl", "queenstown", "chc"],
    tagline: "南半球峡湾与银河湖泊",
    gradient: "linear-gradient(135deg, #144d66 0%, #3d8ea8 55%, #b8dce8 100%)",
  },
  {
    slug: "taiwan",
    keywords: ["台湾", "taiwan", "taipei", "tpe", "台北"],
    tagline: "太平洋东岸与山城夜市",
    gradient: "linear-gradient(135deg, #1e587e 0%, #4b94b4 55%, #cfe5ef 100%)",
  },
  {
    slug: "australia",
    keywords: ["澳大利亚", "澳洲", "australia", "syd", "mel", "per", "bne"],
    tagline: "南太平洋海岸与红土大陆",
    gradient: "linear-gradient(135deg, #175480 0%, #3f98bc 52%, #e4c694 100%)",
  },
  {
    slug: "shangri-la",
    keywords: ["香格里拉", "shangri-la", "dig"],
    tagline: "藏地草原与雪山寺院",
    gradient: "linear-gradient(135deg, #244a72 0%, #668db2 54%, #dfcba8 100%)",
  },
  {
    slug: "istanbul",
    keywords: ["伊斯坦布尔", "istanbul", "turkey", "ist"],
    tagline: "博斯普鲁斯海峡与欧亚穹顶",
    gradient: "linear-gradient(135deg, #25466d 0%, #6089ad 52%, #e2b886 100%)",
  },
  {
    slug: "italy",
    keywords: ["意大利", "italy", "fco", "mxp", "rome", "venice"],
    tagline: "地中海悬崖小镇与文艺复兴",
    gradient: "linear-gradient(135deg, #1d5786 0%, #4f98be 55%, #ebd0a6 100%)",
  },
  {
    slug: "france",
    keywords: ["法国", "france", "cdg", "paris", "nce"],
    tagline: "塞纳河畔与蔚蓝海岸",
    gradient: "linear-gradient(135deg, #214a76 0%, #5f8db8 55%, #e5d8c5 100%)",
  },
  {
    slug: "gansu",
    keywords: ["甘肃", "gansu", "lhw", "dnh", "敦煌", "张掖"],
    tagline: "河西走廊与大漠丹霞",
    gradient: "linear-gradient(135deg, #4b5d78 0%, #a57d5a 56%, #e7c99d 100%)",
  },
  {
    slug: "qinghai",
    keywords: ["青海", "qinghai", "xnn"],
    tagline: "高原蓝湖与天空之镜",
    gradient: "linear-gradient(135deg, #18588c 0%, #5ea4d4 54%, #d9eef9 100%)",
  },
  {
    slug: "xinjiang",
    keywords: ["新疆", "xinjiang", "yin", "伊犁", "喀纳斯"],
    tagline: "天山云杉、草原与翡翠湖",
    gradient: "linear-gradient(135deg, #1a546e 0%, #4f979e 56%, #d9e6d0 100%)",
  },
  {
    slug: "lugu-lake",
    keywords: ["泸沽湖", "lugu lake", "nlh"],
    tagline: "高原碧水与猪槽船晨雾",
    gradient: "linear-gradient(135deg, #1a557c 0%, #4f95b9 55%, #d6eaf3 100%)",
  },
  {
    slug: "namtso",
    keywords: ["纳木错", "圣象天门", "namtso"],
    tagline: "藏北圣湖与念青唐古拉雪峰",
    gradient: "linear-gradient(135deg, #12487c 0%, #3d8ac4 54%, #dcecf8 100%)",
  },
  {
    slug: "tibet",
    keywords: ["西藏", "tibet", "lhasa", "拉萨", "lxa"],
    tagline: "日光之城与雪域圣湖",
    gradient: "linear-gradient(135deg, #1d4a7c 0%, #5d8ebc 56%, #e2d5be 100%)",
  },
  // Visited 18
  {
    slug: "lijiang",
    keywords: ["丽江", "lijiang", "ljg"],
    tagline: "玉龙雪山与茶马古镇",
    gradient: "linear-gradient(135deg, #275072 0%, #638ead 100%)",
  },
  {
    slug: "hefei",
    keywords: ["合肥", "hefei", "hfe"],
    tagline: "巢湖烟波与江淮风物",
    gradient: "linear-gradient(135deg, #2b5472 0%, #6c96b2 100%)",
  },
  {
    slug: "shanghai",
    keywords: ["上海", "shanghai", "pvg", "sha"],
    tagline: "外滩灯火与黄浦江风",
    gradient: "linear-gradient(135deg, #1b3d63 0%, #4c7ba6 100%)",
  },
  {
    slug: "jinan",
    keywords: ["济南", "jinan", "tna"],
    tagline: "大明湖畔与泉水叮咚",
    gradient: "linear-gradient(135deg, #25556e 0%, #6396aa 100%)",
  },
  {
    slug: "bali",
    keywords: ["巴厘岛", "bali", "dps"],
    tagline: "印度洋落日与乌布梯田",
    gradient: "linear-gradient(135deg, #1b5c78 0%, #52a0a8 100%)",
  },
  {
    slug: "singapore",
    keywords: ["新加坡", "singapore", "sin"],
    tagline: "滨海湾夜色与花园城市",
    gradient: "linear-gradient(135deg, #174974 0%, #4488b4 100%)",
  },
  {
    slug: "leeds",
    keywords: ["利兹", "leeds", "lba"],
    tagline: "约克郡红砖与英伦河谷",
    gradient: "linear-gradient(135deg, #324a64 0%, #6d859c 100%)",
  },
  {
    slug: "phuket",
    keywords: ["普吉岛", "phuket", "hkt"],
    tagline: "安达曼海湾与热带长尾船",
    gradient: "linear-gradient(135deg, #136180 0%, #46a5bc 100%)",
  },
  {
    slug: "jeju",
    keywords: ["济州岛", "jeju", "cju"],
    tagline: "火山海岸与橘林微风",
    gradient: "linear-gradient(135deg, #1e5b82 0%, #5da1c2 100%)",
  },
  {
    slug: "bangkok",
    keywords: ["曼谷", "bangkok", "bkk"],
    tagline: "湄南河畔与金色佛塔",
    gradient: "linear-gradient(135deg, #324f72 0%, #7c8ea8 100%)",
  },
  {
    slug: "johor-bahru",
    keywords: ["新山", "johor bahru", "jhb"],
    tagline: "柔佛海峡与南洋骑楼",
    gradient: "linear-gradient(135deg, #1e5776 0%, #5594ad 100%)",
  },
  {
    slug: "penang",
    keywords: ["槟城", "penang", "pen"],
    tagline: "乔治市壁画与娘惹老街",
    gradient: "linear-gradient(135deg, #255774 0%, #6396aa 100%)",
  },
  {
    slug: "yangzhou",
    keywords: ["扬州", "yangzhou", "yty"],
    tagline: "瘦西湖柳色与淮扬早茶",
    gradient: "linear-gradient(135deg, #2a5970 0%, #689aa8 100%)",
  },
  {
    slug: "suzhou",
    keywords: ["苏州", "suzhou", "wux"],
    tagline: "姑苏园林与粉墙黛瓦",
    gradient: "linear-gradient(135deg, #2d566c 0%, #6c94a6 100%)",
  },
  {
    slug: "ningbo",
    keywords: ["宁波", "ningbo", "ngb"],
    tagline: "东海港城与天一书香",
    gradient: "linear-gradient(135deg, #204e72 0%, #5a8cae 100%)",
  },
  {
    slug: "urumqi",
    keywords: ["乌鲁木齐", "urumqi", "urc"],
    tagline: "博格达雪峰与天池风光",
    gradient: "linear-gradient(135deg, #225174 0%, #5c91b4 100%)",
  },
  {
    slug: "kobe",
    keywords: ["神户", "kobe", "kix"],
    tagline: "六甲山港湾与红塔夜色",
    gradient: "linear-gradient(135deg, #204970 0%, #5c89ae 100%)",
  },
  {
    slug: "london",
    keywords: ["伦敦", "london", "lhr"],
    tagline: "泰晤士河与塔桥微雨",
    gradient: "linear-gradient(135deg, #254364 0%, #5e7fa0 100%)",
  },
];

export function getDestinationVisual(destination: Destination): DestinationVisual {
  const haystack = [
    destination.id,
    destination.name,
    destination.englishName,
    destination.placeCode,
  ]
    .join(" ")
    .toLowerCase();

  for (const entry of PHOTO_ENTRIES) {
    if (entry.keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      return {
        photoUrl: `${import.meta.env.BASE_URL}images/destinations/${entry.slug}.jpg`,
        fallbackGradient: entry.gradient,
        tagline: entry.tagline,
      };
    }
  }

  return {
    photoUrl: null,
    fallbackGradient:
      "linear-gradient(135deg, #1b4f7d 0%, #4b91ba 55%, #cfe5f2 100%)",
    tagline: destination.airportName || destination.englishName || "待启程的目的地",
  };
}
