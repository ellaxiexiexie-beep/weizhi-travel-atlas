// Chinese-first destination catalog & global nearest-airport resolver.

const EARTH_RADIUS_KM = 6371;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

// Major commercial airports worldwide for Haversine nearest-airport fallback.
// Format: [iata, zhName, enName, countryCode, countryZh, lat, lng]
export const MAJOR_AIRPORTS = [
  // China
  ["PEK", "北京首都国际机场", "Beijing Capital", "CN", "中国", 40.0799, 116.6031],
  ["PKX", "北京大兴国际机场", "Beijing Daxing", "CN", "中国", 39.5098, 116.4105],
  ["PVG", "上海浦东国际机场", "Shanghai Pudong", "CN", "中国", 31.1443, 121.8083],
  ["SHA", "上海虹桥国际机场", "Shanghai Hongqiao", "CN", "中国", 31.1979, 121.3363],
  ["HGH", "杭州萧山国际机场", "Hangzhou Xiaoshan", "CN", "中国", 30.2295, 120.4344],
  ["CAN", "广州白云国际机场", "Guangzhou Baiyun", "CN", "中国", 23.3924, 113.2988],
  ["SZX", "深圳宝安国际机场", "Shenzhen Bao'an", "CN", "中国", 22.6393, 113.8107],
  ["TFU", "成都天府国际机场", "Chengdu Tianfu", "CN", "中国", 30.3125, 104.4413],
  ["CTU", "成都双流国际机场", "Chengdu Shuangliu", "CN", "中国", 30.5785, 103.9471],
  ["CKG", "重庆江北国际机场", "Chongqing Jiangbei", "CN", "中国", 29.7192, 106.6417],
  ["XIY", "西安咸阳国际机场", "Xi'an Xianyang", "CN", "中国", 34.4471, 108.7516],
  ["KMG", "昆明长水国际机场", "Kunming Changshui", "CN", "中国", 25.1019, 102.9292],
  ["LJG", "丽江三义国际机场", "Lijiang Sanyi", "CN", "中国", 26.6792, 100.246],
  ["DLU", "大理凤仪机场", "Dali Fengyi", "CN", "中国", 25.6494, 100.3194],
  ["DIG", "迪庆香格里拉机场", "Diqing Shangri-La", "CN", "中国", 27.7936, 99.6772],
  ["NLH", "宁蒗泸沽湖机场", "Ninglang Luguhu", "CN", "中国", 27.5442, 100.7575],
  ["JHG", "西双版纳嘎洒国际机场", "Xishuangbanna Gasa", "CN", "中国", 21.9739, 100.7596],
  ["TCZ", "腾冲驼峰机场", "Tengchong Tuofeng", "CN", "中国", 24.9381, 98.4831],
  ["LUM", "德宏芒市机场", "Dehong Mangshi", "CN", "中国", 24.4019, 98.5328],
  ["LXA", "拉萨贡嘎国际机场", "Lhasa Gonggar", "CN", "中国", 29.2978, 90.9119],
  ["LZY", "林芝米林机场", "Nyingchi Mainling", "CN", "中国", 29.3033, 94.3353],
  ["DCY", "稻城亚丁机场", "Daocheng Yading", "CN", "中国", 29.3231, 100.0533],
  ["KGT", "康定机场", "Kangding", "CN", "中国", 30.1575, 101.7347],
  ["JZH", "九寨黄龙机场", "Jiuzhai Huanglong", "CN", "中国", 32.857, 103.683],
  ["URC", "乌鲁木齐地窝堡国际机场", "Urumqi Diwopu", "CN", "中国", 43.9071, 87.4742],
  ["AAT", "阿勒泰雪都机场", "Altay", "CN", "中国", 47.7504, 88.0862],
  ["KJI", "喀纳斯机场", "Kanas", "CN", "中国", 48.2225, 86.9958],
  ["YIN", "伊宁机场", "Yining", "CN", "中国", 43.9558, 81.3303],
  ["BPL", "博乐阿拉山口机场", "Bole Alashankou", "CN", "中国", 44.895, 82.300],
  ["KHG", "喀什徕宁国际机场", "Kashgar", "CN", "中国", 39.5429, 76.02],
  ["DNH", "敦煌莫高国际机场", "Dunhuang Mogao", "CN", "中国", 40.1611, 94.8092],
  ["YZY", "张掖甘州机场", "Zhangye Ganzhou", "CN", "中国", 38.8022, 100.675],
  ["LHW", "兰州中川国际机场", "Lanzhou Zhongchuan", "CN", "中国", 36.5152, 103.6205],
  ["XNN", "西宁曹家堡国际机场", "Xining Caojiabao", "CN", "中国", 36.5275, 102.0428],
  ["KWL", "桂林两江国际机场", "Guilin Liangjiang", "CN", "中国", 25.2181, 110.0392],
  ["DYG", "张家界荷花国际机场", "Zhangjiajie Hehua", "CN", "中国", 29.1028, 110.4431],
  ["CSX", "长沙黄花国际机场", "Changsha Huanghua", "CN", "中国", 28.1892, 113.22],
  ["WUH", "武汉天河国际机场", "Wuhan Tianhe", "CN", "中国", 30.7838, 114.2081],
  ["NKG", "南京禄口国际机场", "Nanjing Lukou", "CN", "中国", 31.742, 118.862],
  ["HFE", "合肥新桥国际机场", "Hefei Xinqiao", "CN", "中国", 31.9872, 116.9758],
  ["TNA", "济南遥墙国际机场", "Jinan Yaoqiang", "CN", "中国", 36.8572, 117.216],
  ["YTY", "扬州泰州国际机场", "Yangzhou Taizhou", "CN", "中国", 32.5633, 119.7197],
  ["WUX", "无锡硕放国际机场", "Wuxi Shuofang", "CN", "中国", 31.4944, 120.4294],
  ["NGB", "宁波栎社国际机场", "Ningbo Lishe", "CN", "中国", 29.8267, 121.4619],
  ["XMN", "厦门高崎国际机场", "Xiamen Gaoqi", "CN", "中国", 24.544, 118.1277],
  ["FOC", "福州长乐国际机场", "Fuzhou Changle", "CN", "中国", 25.9351, 119.6633],
  ["JJN", "泉州晋江国际机场", "Quanzhou Jinjiang", "CN", "中国", 24.7964, 118.5897],
  ["JDZ", "景德镇罗家机场", "Jingdezhen Luojia", "CN", "中国", 29.3386, 117.1764],
  ["TXN", "黄山屯溪国际机场", "Huangshan Tunxi", "CN", "中国", 29.7333, 118.2561],
  ["TAO", "青岛胶东国际机场", "Qingdao Jiaodong", "CN", "中国", 36.3661, 120.0972],
  ["WEH", "威海大水泊国际机场", "Weihai Dashuibo", "CN", "中国", 37.1871, 122.2288],
  ["DLC", "大连周水子国际机场", "Dalian Zhoushuizi", "CN", "中国", 38.9657, 121.5386],
  ["BPE", "秦皇岛北戴河机场", "Qinhuangdao Beidaihe", "CN", "中国", 39.6681, 119.0622],
  ["HRB", "哈尔滨太平国际机场", "Harbin Taiping", "CN", "中国", 45.6234, 126.2503],
  ["OHE", "漠河古莲机场", "Mohe Gulian", "CN", "中国", 52.9128, 122.42],
  ["NBS", "长白山机场", "Changbaishan", "CN", "中国", 42.0669, 127.6119],
  ["YNJ", "延吉朝阳川国际机场", "Yanji Chaoyangchuan", "CN", "中国", 42.8828, 129.4513],
  ["HLD", "呼伦贝尔海拉尔机场", "Hailar", "CN", "中国", 49.205, 119.825],
  ["YIE", "阿尔山伊尔施机场", "Arxan", "CN", "中国", 47.3106, 119.9181],
  ["SYX", "三亚凤凰国际机场", "Sanya Phoenix", "CN", "中国", 18.3029, 109.4123],
  ["HAK", "海口美兰国际机场", "Haikou Meilan", "CN", "中国", 19.9349, 110.459],
  ["BHY", "北海福成机场", "Beihai Fucheng", "CN", "中国", 21.5394, 109.2939],
  ["KWE", "贵阳龙洞堡国际机场", "Guiyang Longdongbao", "CN", "中国", 26.5385, 106.8007],
  ["HKG", "香港国际机场", "Hong Kong", "HK", "中国香港", 22.308, 113.9185],
  ["MFM", "澳门国际机场", "Macau", "MO", "中国澳门", 22.1496, 113.5915],
  ["TPE", "台北桃园国际机场", "Taipei Taoyuan", "TW", "中国台湾", 25.0777, 121.2328],
  ["KHH", "高雄国际机场", "Kaohsiung", "TW", "中国台湾", 22.5771, 120.35],
  ["HUN", "花莲机场", "Hualien", "TW", "中国台湾", 24.0231, 121.6178],

  // Japan & Korea
  ["HND", "东京羽田国际机场", "Tokyo Haneda", "JP", "日本", 35.5494, 139.7798],
  ["NRT", "东京成田国际机场", "Tokyo Narita", "JP", "日本", 35.7647, 140.3864],
  ["KIX", "大阪关西国际机场", "Osaka Kansai", "JP", "日本", 34.4347, 135.244],
  ["NGO", "名古屋中部国际机场", "Nagoya Chubu", "JP", "日本", 34.8584, 136.8054],
  ["CTS", "札幌新千岁国际机场", "Sapporo New Chitose", "JP", "日本", 42.7752, 141.6923],
  ["OKA", "冲绳那霸国际机场", "Okinawa Naha", "JP", "日本", 26.1958, 127.6459],
  ["FUK", "福冈机场", "Fukuoka", "JP", "日本", 33.5859, 130.4507],
  ["TAK", "高松机场", "Takamatsu", "JP", "日本", 34.2142, 134.0156],
  ["KMQ", "小松机场", "Komatsu", "JP", "日本", 36.3946, 136.4065],
  ["ICN", "首尔仁川国际机场", "Seoul Incheon", "KR", "韩国", 37.4602, 126.4407],
  ["PUS", "釜山金海国际机场", "Busan Gimhae", "KR", "韩国", 35.1796, 128.9382],
  ["CJU", "济州国际机场", "Jeju", "KR", "韩国", 33.5113, 126.493],

  // Southeast & South Asia
  ["BKK", "曼谷素万那普国际机场", "Bangkok Suvarnabhumi", "TH", "泰国", 13.69, 100.7501],
  ["CNX", "清迈国际机场", "Chiang Mai", "TH", "泰国", 18.7668, 98.9626],
  ["HKT", "普吉国际机场", "Phuket", "TH", "泰国", 8.1132, 98.3169],
  ["KBV", "甲米国际机场", "Krabi", "TH", "泰国", 8.0991, 98.9862],
  ["USM", "苏梅岛国际机场", "Koh Samui", "TH", "泰国", 9.5478, 100.0623],
  ["SIN", "新加坡樟宜国际机场", "Singapore Changi", "SG", "新加坡", 1.3644, 103.9915],
  ["KUL", "吉隆坡国际机场", "Kuala Lumpur", "MY", "马来西亚", 2.7456, 101.7072],
  ["JHB", "新山士乃国际机场", "Johor Bahru Senai", "MY", "马来西亚", 1.6413, 103.6696],
  ["PEN", "槟城国际机场", "Penang", "MY", "马来西亚", 5.2971, 100.2769],
  ["BKI", "亚庇国际机场", "Kota Kinabalu", "MY", "马来西亚", 5.9372, 116.0512],
  ["TWU", "斗湖机场", "Tawau", "MY", "马来西亚", 4.3134, 118.1219],
  ["DPS", "巴厘岛伍拉·赖国际机场", "Bali Ngurah Rai", "ID", "印度尼西亚", -8.7482, 115.1672],
  ["CGK", "雅加达苏加诺-哈达国际机场", "Jakarta", "ID", "印度尼西亚", -6.1256, 106.6559],
  ["HAN", "河内内排国际机场", "Hanoi Noi Bai", "VN", "越南", 21.2212, 105.8072],
  ["SGN", "胡志明新山一国际机场", "Ho Chi Minh City", "VN", "越南", 10.8188, 106.6519],
  ["DAD", "岘港国际机场", "Da Nang", "VN", "越南", 16.0439, 108.1994],
  ["CXR", "芽庄金兰国际机场", "Nha Trang Cam Ranh", "VN", "越南", 11.9982, 109.2194],
  ["PQC", "富国岛国际机场", "Phu Quoc", "VN", "越南", 10.1698, 103.9931],
  ["SAI", "暹粒吴哥国际机场", "Siem Reap Angkor", "KH", "柬埔寨", 13.369, 104.222],
  ["LPQ", "琅勃拉邦国际机场", "Luang Prabang", "LA", "老挝", 19.8973, 102.1609],
  ["MNL", "马尼拉国际机场", "Manila", "PH", "菲律宾", 14.5086, 121.0194],
  ["CEB", "宿务麦克坦国际机场", "Cebu", "PH", "菲律宾", 10.3075, 123.9794],
  ["KTM", "加德满都特里布万国际机场", "Kathmandu", "NP", "尼泊尔", 27.6966, 85.3591],
  ["CMB", "科伦坡班达拉奈克国际机场", "Colombo", "LK", "斯里兰卡", 7.1808, 79.8841],
  ["MLE", "马累维拉纳国际机场", "Male Velana", "MV", "马尔代夫", 4.1918, 73.5291],
  ["DEL", "新德里英迪拉·甘地国际机场", "Delhi", "IN", "印度", 28.5562, 77.1],
  ["BOM", "孟买国际机场", "Mumbai", "IN", "印度", 19.0896, 72.8656],

  // Middle East, Caucasus & Africa
  ["DXB", "迪拜国际机场", "Dubai", "AE", "阿联酋", 25.2532, 55.3657],
  ["AUH", "阿布扎比国际机场", "Abu Dhabi", "AE", "阿联酋", 24.433, 54.6511],
  ["DOH", "多哈哈马德国际机场", "Doha Hamad", "QA", "卡塔尔", 25.2731, 51.6081],
  ["IST", "伊斯坦布尔国际机场", "Istanbul", "TR", "土耳其", 41.2753, 28.7519],
  ["ASR", "开塞利机场", "Kayseri", "TR", "土耳其", 38.7704, 35.4954],
  ["NAV", "内夫谢希尔卡帕多奇亚机场", "Nevsehir Cappadocia", "TR", "土耳其", 38.7719, 34.5345],
  ["AYT", "安塔利亚国际机场", "Antalya", "TR", "土耳其", 36.8987, 30.8005],
  ["TBS", "第比利斯国际机场", "Tbilisi", "GE", "格鲁吉亚", 41.6692, 44.9547],
  ["ALA", "阿拉木图国际机场", "Almaty", "KZ", "哈萨克斯坦", 43.3521, 77.0405],
  ["TAS", "塔什干国际机场", "Tashkent", "UZ", "乌兹别克斯坦", 41.2579, 69.2812],
  ["CAI", "开罗国际机场", "Cairo", "EG", "埃及", 30.1219, 31.4056],
  ["LXR", "卢克索国际机场", "Luxor", "EG", "埃及", 25.671, 32.7066],
  ["CMN", "卡萨布兰卡穆罕默德五世国际机场", "Casablanca", "MA", "摩洛哥", 33.3675, -7.5899],
  ["RAK", "马拉喀什梅纳拉国际机场", "Marrakech", "MA", "摩洛哥", 31.6069, -8.0363],
  ["TNG", "丹吉尔国际机场", "Tangier", "MA", "摩洛哥", 35.7269, -5.9169],
  ["CPT", "开普敦国际机场", "Cape Town", "ZA", "南非", -33.9648, 18.6017],
  ["NBO", "内罗毕乔莫·肯雅塔国际机场", "Nairobi", "KE", "肯尼亚", -1.3192, 36.9278],
  ["MRU", "毛里求斯国际机场", "Mauritius", "MU", "毛里求斯", -20.4302, 57.6836],
  ["SEZ", "塞舌尔国际机场", "Seychelles", "SC", "塞舌尔", -4.6743, 55.5218],

  // Europe
  ["CDG", "巴黎戴高乐国际机场", "Paris Charles de Gaulle", "FR", "法国", 49.0097, 2.5479],
  ["NCE", "尼斯蔚蓝海岸国际机场", "Nice Cote d'Azur", "FR", "法国", 43.6584, 7.2159],
  ["MRS", "马赛普罗旺斯机场", "Marseille Provence", "FR", "法国", 43.4393, 5.2214],
  ["LHR", "伦敦希思罗国际机场", "London Heathrow", "GB", "英国", 51.47, -0.4543],
  ["LBA", "利兹布拉德福德国际机场", "Leeds Bradford", "GB", "英国", 53.8659, -1.6606],
  ["EDI", "爱丁堡国际机场", "Edinburgh", "GB", "英国", 55.95, -3.3725],
  ["INV", "因弗内斯机场", "Inverness", "GB", "英国", 57.5425, -4.0475],
  ["DUB", "都柏林国际机场", "Dublin", "IE", "爱尔兰", 53.4213, -6.2701],
  ["FCO", "罗马菲乌米奇诺国际机场", "Rome Fiumicino", "IT", "意大利", 41.8003, 12.2389],
  ["MXP", "米兰马尔彭萨国际机场", "Milan Malpensa", "IT", "意大利", 45.6306, 8.7281],
  ["VCE", "威尼斯马可波罗国际机场", "Venice Marco Polo", "IT", "意大利", 45.5053, 12.3519],
  ["FLR", "佛罗伦萨机场", "Florence", "IT", "意大利", 43.81, 11.2051],
  ["PSA", "比萨国际机场", "Pisa", "IT", "意大利", 43.6839, 10.3927],
  ["NAP", "那不勒斯国际机场", "Naples", "IT", "意大利", 40.886, 14.2908],
  ["CTA", "卡塔尼亚西西里机场", "Catania", "IT", "意大利", 37.4668, 15.0664],
  ["BCN", "巴塞罗那埃尔普拉特国际机场", "Barcelona", "ES", "西班牙", 41.2974, 2.0833],
  ["MAD", "马德里巴拉哈斯国际机场", "Madrid", "ES", "西班牙", 40.4983, -3.5676],
  ["SVQ", "塞维利亚机场", "Seville", "ES", "西班牙", 37.418, -5.8931],
  ["AGP", "马拉加机场", "Malaga", "ES", "西班牙", 36.6749, -4.4991],
  ["LIS", "里斯本国际机场", "Lisbon", "PT", "葡萄牙", 38.7742, -9.1342],
  ["OPO", "波尔图国际机场", "Porto", "PT", "葡萄牙", 41.2481, -8.6814],
  ["ZRH", "苏黎世国际机场", "Zurich", "CH", "瑞士", 47.4647, 8.5492],
  ["GVA", "日内瓦国际机场", "Geneva", "CH", "瑞士", 46.2381, 6.1089],
  ["VIE", "维也纳国际机场", "Vienna", "AT", "奥地利", 48.1103, 16.5697],
  ["SZG", "萨尔茨堡机场", "Salzburg", "AT", "奥地利", 47.7933, 13.0043],
  ["MUC", "慕尼黑国际机场", "Munich", "DE", "德国", 48.3538, 11.7861],
  ["FRA", "法兰克福国际机场", "Frankfurt", "DE", "德国", 50.0379, 8.5622],
  ["BER", "柏林勃兰登堡国际机场", "Berlin Brandenburg", "DE", "德国", 52.3667, 13.5033],
  ["AMS", "阿姆斯特丹史基浦国际机场", "Amsterdam Schiphol", "NL", "荷兰", 52.3105, 4.7683],
  ["BRU", "布鲁塞尔国际机场", "Brussels", "BE", "比利时", 50.9014, 4.4844],
  ["PRG", "布拉格瓦茨拉夫·哈维尔国际机场", "Prague", "CZ", "捷克", 50.1008, 14.26],
  ["BUD", "布达佩斯国际机场", "Budapest", "HU", "匈牙利", 47.4298, 19.2611],
  ["ATH", "雅典国际机场", "Athens", "GR", "希腊", 37.9364, 23.9445],
  ["JTR", "圣托里尼国际机场", "Santorini", "GR", "希腊", 36.3992, 25.4793],
  ["JMK", "米科诺斯机场", "Mykonos", "GR", "希腊", 37.4351, 25.3481],
  ["DBV", "杜布罗夫尼克机场", "Dubrovnik", "HR", "克罗地亚", 42.5614, 18.2682],
  ["CPH", "哥本哈根国际机场", "Copenhagen", "DK", "丹麦", 55.618, 12.656],
  ["ARN", "斯德哥尔摩阿兰达国际机场", "Stockholm Arlanda", "SE", "瑞典", 59.6519, 17.9186],
  ["OSL", "奥斯陆加勒穆恩国际机场", "Oslo", "NO", "挪威", 60.1976, 11.1004],
  ["BGO", "卑尔根机场", "Bergen", "NO", "挪威", 60.2934, 5.2181],
  ["TOS", "特罗姆瑟机场", "Tromso", "NO", "挪威", 69.6833, 18.9189],
  ["EVE", "哈尔斯塔/纳尔维克机场", "Harstad/Narvik Evenes", "NO", "挪威", 68.4913, 16.6781],
  ["HEL", "赫尔辛基万塔国际机场", "Helsinki", "FI", "芬兰", 60.3172, 24.9633],
  ["RVN", "罗瓦涅米圣诞老人村机场", "Rovaniemi", "FI", "芬兰", 66.5648, 25.8304],
  ["KEF", "凯夫拉维克国际机场（雷克雅未克）", "Reykjavik Keflavik", "IS", "冰岛", 63.985, -22.6056],
  ["FAE", "沃格国际机场（法罗群岛）", "Vagar Faroe Islands", "FO", "法罗群岛", 62.0636, -7.2772],

  // Americas
  ["JFK", "纽约肯尼迪国际机场", "New York JFK", "US", "美国", 40.6413, -73.7781],
  ["SFO", "旧金山国际机场", "San Francisco", "US", "美国", 37.6213, -122.379],
  ["LAX", "洛杉矶国际机场", "Los Angeles", "US", "美国", 33.9416, -118.4085],
  ["SEA", "西雅图-塔科马国际机场", "Seattle-Tacoma", "US", "美国", 47.4502, -122.3088],
  ["BOS", "波士顿洛根国际机场", "Boston Logan", "US", "美国", 42.3656, -71.0096],
  ["MIA", "迈阿密国际机场", "Miami", "US", "美国", 25.7959, -80.287],
  ["LAS", "拉斯维加斯哈里·里德国际机场", "Las Vegas", "US", "美国", 36.084, -115.1537],
  ["BZN", "博兹曼黄石国际机场", "Bozeman Yellowstone", "US", "美国", 45.7772, -111.153],
  ["HNL", "火奴鲁鲁丹尼尔·井上国际机场", "Honolulu", "US", "美国", 21.3187, -157.9225],
  ["FAI", "费尔班克斯国际机场", "Fairbanks", "US", "美国", 64.8151, -147.856],
  ["YVR", "温哥华国际机场", "Vancouver", "CA", "加拿大", 49.1967, -123.1815],
  ["YYC", "卡尔加里国际机场", "Calgary", "CA", "加拿大", 51.1215, -114.0076],
  ["YYZ", "多伦多皮尔逊国际机场", "Toronto Pearson", "CA", "加拿大", 43.6777, -79.6248],
  ["YUL", "蒙特利尔特鲁多国际机场", "Montreal", "CA", "加拿大", 45.4706, -73.7408],
  ["MEX", "墨西哥城国际机场", "Mexico City", "MX", "墨西哥", 19.4361, -99.0719],
  ["CUN", "坎昆国际机场", "Cancun", "MX", "墨西哥", 21.0365, -86.8771],
  ["LIM", "利马豪尔赫·查韦斯国际机场", "Lima", "PE", "秘鲁", -12.0219, -77.1143],
  ["CUZ", "库斯科国际机场", "Cusco", "PE", "秘鲁", -13.5357, -71.9388],
  ["EZE", "布宜诺斯艾利斯埃塞萨国际机场", "Buenos Aires", "AR", "阿根廷", -34.8222, -58.5358],
  ["USH", "乌斯怀亚国际机场", "Ushuaia", "AR", "阿根廷", -54.8433, -68.2958],
  ["GIG", "里约热内卢加利昂国际机场", "Rio de Janeiro", "BR", "巴西", -22.809, -43.2506],
  ["SCL", "圣地亚哥国际机场", "Santiago", "CL", "智利", -33.393, -70.7858],

  // Oceania
  ["SYD", "悉尼金斯福德·史密斯国际机场", "Sydney", "AU", "澳大利亚", -33.9399, 151.1753],
  ["MEL", "墨尔本国际机场", "Melbourne", "AU", "澳大利亚", -37.669, 144.841],
  ["BNE", "布里斯班国际机场", "Brisbane", "AU", "澳大利亚", -27.3842, 153.1175],
  ["CNS", "凯恩斯国际机场", "Cairns", "AU", "澳大利亚", -16.8858, 145.7553],
  ["PER", "珀斯国际机场", "Perth", "AU", "澳大利亚", -31.9403, 115.967],
  ["HBA", "霍巴特国际机场", "Hobart", "AU", "澳大利亚", -42.8361, 147.5103],
  ["AKL", "奥克兰国际机场", "Auckland", "NZ", "新西兰", -37.0082, 174.785],
  ["ZQN", "皇后镇国际机场", "Queenstown", "NZ", "新西兰", -45.0211, 168.7392],
  ["CHC", "基督城国际机场", "Christchurch", "NZ", "新西兰", -43.4894, 172.5322],
  ["NAN", "楠迪国际机场（斐济）", "Nadi Fiji", "FJ", "斐济", -17.7554, 177.4434],
  ["PPT", "帕皮提法阿国际机场（大溪地）", "Papeete Tahiti", "PF", "法属波利尼西亚", -17.5567, -149.6114],
];

const airportByCode = new Map(
  MAJOR_AIRPORTS.map(([code, zhName, enName, countryCode, countryZh, lat, lng]) => [
    code,
    { code, zhName, enName, countryCode, countryZh, lat, lng },
  ]),
);

export function getAirportInfo(code) {
  return airportByCode.get(String(code || "").toUpperCase()) || null;
}

export function buildArrivalRoutePlan(placeName, nearest) {
  if (!nearest) return "";
  const km = Math.max(0, Math.round(nearest.distanceKm || 0));
  const roadKm = Math.round(km * 1.28);
  const airportLabel = `${nearest.zhName}（${nearest.code}）`;
  const target = placeName || "该景点";

  if (km <= 28) {
    return `① 先飞 ${airportLabel} → ② 落地打车 / 机场快线约 30—50 分钟直达 ${target}`;
  }
  if (km <= 95) {
    const hours = Math.max(1, Math.round((roadKm / 55) * 2) / 2);
    return `① 先飞 ${airportLabel} → ② 机场包车 / 城际大巴或动车约 ${hours} 小时抵达 ${target}（直线约 ${km} km）`;
  }
  if (km <= 260) {
    const hours = Math.max(2, Math.round((roadKm / 58) * 2) / 2);
    return `① 先飞 ${airportLabel} → ② 换乘动车 / 城际大巴或当地包车约 ${hours} 小时前往 ${target}（直线约 ${km} km）`;
  }
  const hours = Math.max(4.5, Math.round((roadKm / 65) * 2) / 2);
  return `① 先飞最近枢纽 ${airportLabel} → ② 建议在枢纽城市中转休整后，乘高铁、支线航班或包车约 ${hours} 小时前往 ${target}（直线约 ${km} km）`;
}

export function findNearestAirport(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  let best = null;
  let bestDistance = Infinity;
  for (const [code, zhName, enName, countryCode, countryZh, aLat, aLng] of MAJOR_AIRPORTS) {
    const distanceKm = haversineKm(lat, lng, aLat, aLng);
    if (distanceKm < bestDistance) {
      bestDistance = distanceKm;
      best = {
        code,
        zhName,
        enName,
        countryCode,
        countryZh,
        lat: aLat,
        lng: aLng,
        distanceKm: Math.round(distanceKm),
      };
    }
  }
  return best;
}

// Curated Chinese-first travel destinations (including scenic areas & towns that map to their practical nearest arrival airport).
// Format: { name, englishName, countryCode, countryName, code, lat, lng, airportNote?, aliases? }
export const CURATED_DESTINATIONS = [
  // China — Yunnan, Tibet, Sichuan, Xinjiang, Northwest
  { name: "丽江", englishName: "Lijiang", countryCode: "CN", countryName: "中国", code: "LJG", lat: 26.855, lng: 100.2278, airportNote: "直达机场 · 距古城约 40 分钟", aliases: ["丽江古城", "玉龙雪山", "束河"] },
  { name: "大理", englishName: "Dali", countryCode: "CN", countryName: "中国", code: "DLU", lat: 25.6065, lng: 100.2676, airportNote: "直达机场 · 洱海边约 30 分钟", aliases: ["洱海", "喜洲", "双廊"] },
  { name: "香格里拉", englishName: "Shangri-La", countryCode: "CN", countryName: "中国", code: "DIG", lat: 27.8269, lng: 99.706, airportNote: "直达机场 · 距独克宗古城约 15 分钟", aliases: ["迪庆", "普达措", "松赞林寺", "梅里雪山", "雨崩"] },
  { name: "泸沽湖", englishName: "Lugu Lake", countryCode: "CN", countryName: "中国", code: "NLH", lat: 27.7167, lng: 100.7833, airportNote: "最近机场 · 车程约 1 小时（也可飞丽江 LJG 转车）", aliases: ["宁蒗", "里格半岛"] },
  { name: "西双版纳", englishName: "Xishuangbanna", countryCode: "CN", countryName: "中国", code: "JHG", lat: 22.0075, lng: 100.7978, airportNote: "直达机场 · 距景洪市区约 15 分钟", aliases: ["景洪", "告庄"] },
  { name: "腾冲", englishName: "Tengchong", countryCode: "CN", countryName: "中国", code: "TCZ", lat: 25.0206, lng: 98.4906, airportNote: "直达机场 · 距和顺古镇约 25 分钟", aliases: ["和顺古镇", "银杏村"] },
  { name: "芒市", englishName: "Mangshi", countryCode: "CN", countryName: "中国", code: "LUM", lat: 24.4334, lng: 98.5849, airportNote: "直达机场 · 距市区约 15 分钟", aliases: ["德宏", "瑞丽"] },
  { name: "昆明", englishName: "Kunming", countryCode: "CN", countryName: "中国", code: "KMG", lat: 25.0389, lng: 102.7183, airportNote: "直达机场", aliases: ["滇池"] },
  { name: "拉萨", englishName: "Lhasa", countryCode: "CN", countryName: "中国", code: "LXA", lat: 29.65, lng: 91.1, airportNote: "直达机场 · 距市区约 1 小时", aliases: ["布达拉宫", "西藏"] },
  { name: "纳木错 · 圣象天门", englishName: "Namtso · Elephant Trunk Gate", countryCode: "CN", countryName: "中国", code: "LXA", lat: 30.882, lng: 90.453, airportNote: "① 先飞拉萨贡嘎国际机场（LXA，杭州经成都/重庆中转常更省） → ② 拉萨市区休整 1—2 天适应高反 → ③ 经当雄包车/自驾约 4.5—5 小时翻那根拉山口抵达北岸圣象天门（出发前请核实北岸景区实时开放政策）", aliases: ["纳木错", "圣象天门", "纳木错北岸", "当雄", "namtso"] },
  { name: "羊卓雍措", englishName: "Yamdrok Lake", countryCode: "CN", countryName: "中国", code: "LXA", lat: 28.932, lng: 90.728, airportNote: "① 先飞拉萨贡嘎国际机场（LXA） → ② 拉萨市区包车/跟团翻越岗巴拉山口约 2.5 小时直达羊湖", aliases: ["羊湖", "yamdrok"] },
  { name: "珠峰大本营", englishName: "Everest Base Camp", countryCode: "CN", countryName: "中国", code: "LXA", lat: 28.141, lng: 86.852, airportNote: "① 先飞拉萨贡嘎国际机场（LXA） → ② 乘拉日动车约 2.5 小时至日喀则 → ③ 包车约 6 小时抵珠峰大本营（需办边防证）", aliases: ["珠穆朗玛峰", "珠峰", "日喀则"] },
  { name: "茶卡盐湖", englishName: "Chaka Salt Lake", countryCode: "CN", countryName: "中国", code: "XNN", lat: 36.743, lng: 99.085, airportNote: "① 先飞西宁曹家堡（XNN）或飞兰州（LHW）转高铁 1.2h 至西宁 → ② 西宁包车/大巴约 4 小时或旅游专列直达茶卡", aliases: ["天空之镜", "茶卡"] },
  { name: "鸣沙山月牙泉", englishName: "Crescent Lake · Dunhuang", countryCode: "CN", countryName: "中国", code: "DNH", lat: 40.088, lng: 94.669, airportNote: "① 先飞敦煌莫高国际机场（DNH） → ② 机场打车约 25 分钟直达鸣沙山月牙泉", aliases: ["鸣沙山", "月牙泉", "莫高窟"] },
  { name: "张掖七彩丹霞", englishName: "Zhangye Danxia", countryCode: "CN", countryName: "中国", code: "YZY", lat: 38.969, lng: 100.064, airportNote: "① 先飞张掖甘州机场（YZY）或飞兰州（LHW）转高铁 3h → ② 张掖市区打车/专线大巴约 50 分钟抵达景区", aliases: ["七彩丹霞", "丹霞地貌"] },
  { name: "禾木村", englishName: "Hemu Village", countryCode: "CN", countryName: "中国", code: "AAT", lat: 48.575, lng: 87.441, airportNote: "① 先飞乌鲁木齐（URC）转机阿勒泰（AAT）/喀纳斯（KJI） → ② 布尔津换乘包车/区间车约 3—4 小时进禾木", aliases: ["禾木", "喀纳斯禾木"] },
  { name: "梅里雪山", englishName: "Meili Snow Mountain", countryCode: "CN", countryName: "中国", code: "DIG", lat: 28.438, lng: 98.684, airportNote: "① 先飞香格里拉机场（DIG）或飞丽江（LJG）转丽香动车 → ② 香格里拉包车/班车约 3.5 小时达飞来寺看日照金山", aliases: ["飞来寺", "雨崩", "德钦"] },
  { name: "少女峰", englishName: "Jungfraujoch", countryCode: "CH", countryName: "瑞士", code: "ZRH", lat: 46.547, lng: 7.985, airportNote: "① 先飞苏黎世国际机场（ZRH） → ② 机场乘 SBB 火车约 2h 至因特拉肯 → ③ 换乘登山齿轮火车/艾格快线缆车直达", aliases: ["因特拉肯", "劳特布龙嫩", "格林德瓦", "jungfrau"] },
  { name: "大洋路", englishName: "Great Ocean Road", countryCode: "AU", countryName: "澳大利亚", code: "MEL", lat: -38.665, lng: 143.105, airportNote: "① 先飞墨尔本国际机场（MEL） → ② 机场提车自驾或参团约 2.5—3.5 小时起沿南海岸直抵十二门徒岩", aliases: ["十二门徒", "墨尔本大洋路"] },
  { name: "大堡礁", englishName: "Great Barrier Reef", countryCode: "AU", countryName: "澳大利亚", code: "CNS", lat: -16.92, lng: 145.778, airportNote: "① 先飞凯恩斯机场（CNS）或先飞布里斯班（BNE）转机 → ② 凯恩斯码头乘双体船约 45—90 分钟出海", aliases: ["凯恩斯", "圣灵群岛", "心形礁"] },
  { name: "米尔福德峡湾", englishName: "Milford Sound", countryCode: "NZ", countryName: "新西兰", code: "ZQN", lat: -44.671, lng: 167.926, airportNote: "① 先飞奥克兰（AKL）转机皇后镇（ZQN） → ② 皇后镇乘观景大巴或自驾经蒂阿瑙约 4 小时抵峡湾码头", aliases: ["峡湾国家公园", "米佛峡湾"] },
  { name: "特卡波湖", englishName: "Lake Tekapo", countryCode: "NZ", countryName: "新西兰", code: "CHC", lat: -44.004, lng: 170.477, airportNote: "① 先飞基督城机场（CHC） → ② 自驾或乘 InterCity 大巴约 3 小时直达好牧羊人教堂与暗夜星空保护区", aliases: ["好牧羊人教堂", "蒂卡波湖"] },
  { name: "圣米歇尔山", englishName: "Mont-Saint-Michel", countryCode: "FR", countryName: "法国", code: "CDG", lat: 48.636, lng: -1.511, airportNote: "① 先飞巴黎戴高乐（CDG） → ② 蒙帕纳斯站乘 TGV 高铁约 1.5h 至雷恩 → ③ 换乘直达接驳大巴约 1 小时抵岛", aliases: ["诺曼底"] },
  { name: "多洛米蒂", englishName: "Dolomites", countryCode: "IT", countryName: "意大利", code: "VCE", lat: 46.54, lng: 12.135, airportNote: "① 先飞威尼斯机场（VCE）或米兰（MXP） → ② 乘 Cortina Express 直达大巴或自驾约 2.5 小时进山", aliases: ["富纳斯山谷", "科尔蒂纳", "刀锋山"] },
  { name: "卡帕多奇亚", englishName: "Cappadocia", countryCode: "TR", countryName: "土耳其", code: "IST", lat: 38.643, lng: 34.828, airportNote: "① 先飞伊斯坦布尔（IST） → ② 换乘土耳其内陆航班约 1.2h 至开塞利（ASR）/内夫谢希尔（NAV） → ③ 接驳车约 50 分钟抵格雷梅", aliases: ["格雷梅", "热气球"] },
  { name: "九份", englishName: "Jiufen", countryCode: "TW", countryName: "中国台湾", code: "TPE", lat: 25.109, lng: 121.845, airportNote: "① 先飞台北桃园机场（TPE） → ② 机场捷运进台北市区 → ③ 搭 1062 直达巴士或台铁至瑞芳换公车约 1.5 小时上山", aliases: ["九份老街", "平溪", "十分"] },
  { name: "林芝", englishName: "Nyingchi", countryCode: "CN", countryName: "中国", code: "LZY", lat: 29.6491, lng: 94.3615, airportNote: "直达机场 · 距八一镇约 50 分钟", aliases: ["南迦巴瓦", "波密", "桃花沟", "鲁朗"] },
  { name: "稻城亚丁", englishName: "Daocheng Yading", countryCode: "CN", countryName: "中国", code: "DCY", lat: 28.4586, lng: 100.3489, airportNote: "最近机场 · 飞抵稻城亚丁后车程约 2.5 小时", aliases: ["稻城", "亚丁", "川西"] },
  { name: "九寨沟", englishName: "Jiuzhaigou", countryCode: "CN", countryName: "中国", code: "JZH", lat: 33.26, lng: 103.9186, airportNote: "最近机场 · 距沟口约 1.5 小时车程", aliases: ["黄龙"] },
  { name: "色达", englishName: "Seda", countryCode: "CN", countryName: "中国", code: "KGT", lat: 32.2681, lng: 100.3322, airportNote: "就近康定机场（或飞成都 TFU 自驾进川西）", aliases: ["甘孜"] },
  { name: "四姑娘山", englishName: "Mount Siguniang", countryCode: "CN", countryName: "中国", code: "TFU", lat: 31.1069, lng: 102.9022, airportNote: "建议飞成都天府/双流后车程约 4 小时", aliases: ["双桥沟", "阿坝"] },
  { name: "成都", englishName: "Chengdu", countryCode: "CN", countryName: "中国", code: "TFU", lat: 30.5728, lng: 104.0668, airportNote: "主枢纽机场（天府 TFU / 双流 CTU）", aliases: ["四川", "都江堰"] },
  { name: "重庆", englishName: "Chongqing", countryCode: "CN", countryName: "中国", code: "CKG", lat: 29.563, lng: 106.5516, airportNote: "直达机场", aliases: ["山城", "洪崖洞"] },
  { name: "阿勒泰", englishName: "Altay", countryCode: "CN", countryName: "中国", code: "AAT", lat: 47.8449, lng: 88.1413, airportNote: "直达机场 · 北疆门户", aliases: ["北疆", "将军山", "白哈巴"] },
  { name: "喀纳斯", englishName: "Kanas", countryCode: "CN", countryName: "中国", code: "KJI", lat: 48.7167, lng: 87.0167, airportNote: "最近机场 · 飞喀纳斯或阿勒泰后转车约 1.5 小时", aliases: ["禾木", "禾木村", "布尔津"] },
  { name: "伊犁", englishName: "Ili", countryCode: "CN", countryName: "中国", code: "YIN", lat: 43.9169, lng: 81.3242, airportNote: "直达伊宁机场 · 草原环线起点", aliases: ["伊宁", "那拉提", "喀拉峻", "夏塔", "琼库什台"] },
  { name: "赛里木湖", englishName: "Sayram Lake", countryCode: "CN", countryName: "中国", code: "BPL", lat: 44.6, lng: 81.1667, airportNote: "最近机场 · 距博乐约 1.2 小时（也可飞伊宁 YIN）", aliases: ["博乐", "果子沟"] },
  { name: "喀什", englishName: "Kashgar", countryCode: "CN", countryName: "中国", code: "KHG", lat: 39.4677, lng: 75.9898, airportNote: "直达机场 · 南疆与帕米尔门户", aliases: ["南疆", "帕米尔", "塔什库尔干", "白沙湖"] },
  { name: "乌鲁木齐", englishName: "Urumqi", countryCode: "CN", countryName: "中国", code: "URC", lat: 43.8256, lng: 87.6168, airportNote: "新疆主枢纽机场", aliases: ["新疆", "天山天池", "吐鲁番"] },
  { name: "敦煌", englishName: "Dunhuang", countryCode: "CN", countryName: "中国", code: "DNH", lat: 40.1421, lng: 94.662, airportNote: "直达机场 · 距鸣沙山约 25 分钟", aliases: ["莫高窟", "鸣沙山", "月牙泉"] },
  { name: "张掖", englishName: "Zhangye", countryCode: "CN", countryName: "中国", code: "YZY", lat: 38.9259, lng: 100.4498, airportNote: "直达机场 · 距七彩丹霞约 50 分钟", aliases: ["丹霞", "七彩丹霞", "河西走廊"] },
  { name: "青海湖", englishName: "Qinghai Lake", countryCode: "CN", countryName: "中国", code: "XNN", lat: 36.8972, lng: 100.1944, airportNote: "最近枢纽机场 · 飞西宁后车程约 2.5 小时", aliases: ["茶卡盐湖", "西宁", "青甘大环线"] },
  { name: "西安", englishName: "Xi'an", countryCode: "CN", countryName: "中国", code: "XIY", lat: 34.3416, lng: 108.9398, airportNote: "直达机场", aliases: ["长安", "兵马俑"] },

  // China — Coast, Mountains, Islands, Northeast, HK/MO/TW
  { name: "桂林", englishName: "Guilin", countryCode: "CN", countryName: "中国", code: "KWL", lat: 25.274, lng: 110.299, airportNote: "直达机场 · 去阳朔约 1.2 小时", aliases: ["阳朔", "漓江", "龙脊梯田"] },
  { name: "张家界", englishName: "Zhangjiajie", countryCode: "CN", countryName: "中国", code: "DYG", lat: 29.1171, lng: 110.4792, airportNote: "直达机场 · 距天门山约 15 分钟", aliases: ["武陵源", "天门山", "凤凰古城"] },
  { name: "厦门", englishName: "Xiamen", countryCode: "CN", countryName: "中国", code: "XMN", lat: 24.4798, lng: 118.0894, airportNote: "直达机场", aliases: ["鼓浪屿"] },
  { name: "泉州", englishName: "Quanzhou", countryCode: "CN", countryName: "中国", code: "JJN", lat: 24.8741, lng: 118.6757, airportNote: "直达机场 · 距西街约 30 分钟", aliases: ["蟳埔", "晋江"] },
  { name: "霞浦", englishName: "Xiapu", countryCode: "CN", countryName: "中国", code: "FOC", lat: 26.8856, lng: 120.0052, airportNote: "最近大机场 · 飞福州后动车约 1 小时", aliases: ["宁德", "平潭", "福州"] },
  { name: "景德镇", englishName: "Jingdezhen", countryCode: "CN", countryName: "中国", code: "JDZ", lat: 29.2688, lng: 117.1784, airportNote: "直达机场 · 去婺源约 1 小时", aliases: ["婺源", "瑶里"] },
  { name: "黄山", englishName: "Huangshan", countryCode: "CN", countryName: "中国", code: "TXN", lat: 30.1375, lng: 118.1667, airportNote: "直达机场 · 距汤口/宏村约 1 小时", aliases: ["宏村", "徽州", "西递"] },
  { name: "上海", englishName: "Shanghai", countryCode: "CN", countryName: "中国", code: "PVG", lat: 31.2304, lng: 121.4737, airportNote: "直达浦东 PVG / 虹桥 SHA 机场", aliases: ["魔都", "外滩"] },
  { name: "苏州", englishName: "Suzhou", countryCode: "CN", countryName: "中国", code: "WUX", lat: 31.2989, lng: 120.5853, airportNote: "最近机场无锡硕放 WUX（约 40 分钟），也可飞上海虹桥 SHA 转高铁 25 分钟", aliases: ["姑苏", "平江路", "周庄"] },
  { name: "扬州", englishName: "Yangzhou", countryCode: "CN", countryName: "中国", code: "YTY", lat: 32.3942, lng: 119.4129, airportNote: "直达扬州泰州机场 · 距市区约 45 分钟", aliases: ["瘦西湖", "广陵"] },
  { name: "宁波", englishName: "Ningbo", countryCode: "CN", countryName: "中国", code: "NGB", lat: 29.8683, lng: 121.544, airportNote: "直达栎社机场 · 距市区约 25 分钟", aliases: ["甬城", "东钱湖"] },
  { name: "合肥", englishName: "Hefei", countryCode: "CN", countryName: "中国", code: "HFE", lat: 31.8206, lng: 117.2272, airportNote: "直达新桥国际机场", aliases: ["庐州", "安徽"] },
  { name: "济南", englishName: "Jinan", countryCode: "CN", countryName: "中国", code: "TNA", lat: 36.6512, lng: 117.1201, airportNote: "直达遥墙国际机场 · 泉城门户", aliases: ["趵突泉", "大明湖", "山东"] },
  { name: "青岛", englishName: "Qingdao", countryCode: "CN", countryName: "中国", code: "TAO", lat: 36.0671, lng: 120.3826, airportNote: "直达机场", aliases: ["崂山"] },
  { name: "威海", englishName: "Weihai", countryCode: "CN", countryName: "中国", code: "WEH", lat: 37.5131, lng: 122.1204, airportNote: "直达机场 · 环海公路起点", aliases: ["荣成", "那香海"] },
  { name: "大连", englishName: "Dalian", countryCode: "CN", countryName: "中国", code: "DLC", lat: 38.914, lng: 121.6147, airportNote: "直达机场", aliases: ["星海湾"] },
  { name: "阿那亚", englishName: "Aranya", countryCode: "CN", countryName: "中国", code: "BPE", lat: 39.723, lng: 119.342, airportNote: "最近机场 · 距北戴河机场约 40 分钟", aliases: ["秦皇岛", "北戴河", "孤独图书馆"] },
  { name: "哈尔滨", englishName: "Harbin", countryCode: "CN", countryName: "中国", code: "HRB", lat: 45.8038, lng: 126.535, airportNote: "直达机场 · 雪乡与亚布力门户", aliases: ["雪乡", "冰雪大世界"] },
  { name: "漠河", englishName: "Mohe", countryCode: "CN", countryName: "中国", code: "OHE", lat: 52.9718, lng: 122.5393, airportNote: "直达机场 · 中国最北端", aliases: ["北极村"] },
  { name: "长白山", englishName: "Changbaishan", countryCode: "CN", countryName: "中国", code: "NBS", lat: 42.0056, lng: 128.0556, airportNote: "直达机场 · 距西坡约 25 分钟", aliases: ["天池", "二道白河"] },
  { name: "延吉", englishName: "Yanji", countryCode: "CN", countryName: "中国", code: "YNJ", lat: 42.8913, lng: 129.5089, airportNote: "直达机场 · 距市区约 15 分钟", aliases: ["延边"] },
  { name: "呼伦贝尔", englishName: "Hulunbuir", countryCode: "CN", countryName: "中国", code: "HLD", lat: 49.2116, lng: 119.7657, airportNote: "直达海拉尔机场 · 草原核心门户", aliases: ["海拉尔", "满洲里", "额尔古纳"] },
  { name: "阿尔山", englishName: "Arxan", countryCode: "CN", countryName: "中国", code: "YIE", lat: 47.177, lng: 119.9436, airportNote: "直达机场 · 距市区约 25 分钟", aliases: ["兴安盟"] },
  { name: "三亚", englishName: "Sanya", countryCode: "CN", countryName: "中国", code: "SYX", lat: 18.2528, lng: 109.5119, airportNote: "直达机场", aliases: ["亚龙湾", "海棠湾", "万宁", "陵水", "海南"] },
  { name: "万宁", englishName: "Wanning", countryCode: "CN", countryName: "中国", code: "SYX", lat: 18.7952, lng: 110.3897, airportNote: "建议飞三亚凤凰或海口美兰后高铁约 1 小时", aliases: ["日月湾", "神州半岛"] },
  { name: "北海", englishName: "Beihai", countryCode: "CN", countryName: "中国", code: "BHY", lat: 21.4813, lng: 109.1193, airportNote: "直达机场 · 去涠洲岛乘船门户", aliases: ["涠洲岛", "银滩"] },
  { name: "香港", englishName: "Hong Kong", countryCode: "HK", countryName: "中国香港", code: "HKG", lat: 22.3193, lng: 114.1694, airportNote: "直达机场", aliases: ["维多利亚港"] },
  { name: "澳门", englishName: "Macau", countryCode: "MO", countryName: "中国澳门", code: "MFM", lat: 22.1987, lng: 113.5439, airportNote: "直达机场", aliases: ["氹仔"] },
  { name: "台北", englishName: "Taipei", countryCode: "TW", countryName: "中国台湾", code: "TPE", lat: 25.033, lng: 121.5654, airportNote: "直达桃园机场 · 九份与淡水门户", aliases: ["台湾", "九份", "淡水"] },
  { name: "花莲", englishName: "Hualien", countryCode: "TW", countryName: "中国台湾", code: "TPE", lat: 23.9872, lng: 121.6015, airportNote: "常飞台北桃园后乘台铁约 2 小时", aliases: ["太鲁阁", "七星潭"] },
  { name: "垦丁", englishName: "Kenting", countryCode: "TW", countryName: "中国台湾", code: "KHH", lat: 21.9449, lng: 120.7987, airportNote: "最近机场 · 飞高雄后车程约 2 小时", aliases: ["高雄", "恒春"] },

  // Japan & South Korea
  { name: "东京", englishName: "Tokyo", countryCode: "JP", countryName: "日本", code: "HND", lat: 35.6762, lng: 139.6503, airportNote: "推荐羽田 HND（或成田 NRT）", aliases: ["羽田", "成田", "涩谷", "新宿"] },
  { name: "京都", englishName: "Kyoto", countryCode: "JP", countryName: "日本", code: "KIX", lat: 35.0116, lng: 135.7681, airportNote: "最近国际机场 · 飞大阪关西后 Haruka 电车约 75 分钟", aliases: ["岚山", "宇治", "鸭川", "关西"] },
  { name: "大阪", englishName: "Osaka", countryCode: "JP", countryName: "日本", code: "KIX", lat: 34.6937, lng: 135.5023, airportNote: "直达关西国际机场 · 兼顾京都奈良神户", aliases: ["道顿堀", "奈良"] },
  { name: "神户", englishName: "Kobe", countryCode: "JP", countryName: "日本", code: "KIX", lat: 34.6901, lng: 135.1956, airportNote: "最近国际机场 · 关西机场高速船约 30 分钟或电车约 70 分钟直达三宫", aliases: ["有马温泉", "六甲山", "兵库"] },
  { name: "镰仓", englishName: "Kamakura", countryCode: "JP", countryName: "日本", code: "HND", lat: 35.3192, lng: 139.5467, airportNote: "最近机场 · 飞东京羽田后电车约 1 小时", aliases: ["湘南", "江之岛"] },
  { name: "箱根", englishName: "Hakone", countryCode: "JP", countryName: "日本", code: "HND", lat: 35.2324, lng: 139.1069, airportNote: "最近机场 · 飞东京羽田后约 1.5 小时", aliases: ["河口湖", "富士山", "伊豆"] },
  { name: "富士山", englishName: "Mount Fuji", countryCode: "JP", countryName: "日本", code: "HND", lat: 35.3606, lng: 138.7274, airportNote: "最近国际机场 · 飞东京羽田后巴士约 2 小时", aliases: ["河口湖", "忍野八海"] },
  { name: "北海道", englishName: "Hokkaido", countryCode: "JP", countryName: "日本", code: "CTS", lat: 43.0618, lng: 141.3545, airportNote: "直达札幌新千岁机场 · 小樽/富良野/洞爷湖门户", aliases: ["札幌", "小樽", "富良野", "美瑛", "函馆", "登别", "洞爷湖"] },
  { name: "冲绳", englishName: "Okinawa", countryCode: "JP", countryName: "日本", code: "OKA", lat: 26.2124, lng: 127.6809, airportNote: "直达那霸机场", aliases: ["那霸", "宫古岛", "石垣岛"] },
  { name: "福冈", englishName: "Fukuoka", countryCode: "JP", countryName: "日本", code: "FUK", lat: 33.5902, lng: 130.4017, airportNote: "直达机场 · 九州与由布院门户", aliases: ["九州", "由布院", "熊本", "长崎"] },
  { name: "名古屋", englishName: "Nagoya", countryCode: "JP", countryName: "日本", code: "NGO", lat: 35.1815, lng: 136.9066, airportNote: "直达中部国际机场 · 高山与白川乡门户", aliases: ["白川乡", "高山", "金泽"] },
  { name: "濑户内海", englishName: "Seto Inland Sea", countryCode: "JP", countryName: "日本", code: "TAK", lat: 34.3428, lng: 134.0466, airportNote: "最近机场 · 飞高松或大阪关西乘船跳岛", aliases: ["高松", "直岛", "小豆岛", "丰岛"] },
  { name: "首尔", englishName: "Seoul", countryCode: "KR", countryName: "韩国", code: "ICN", lat: 37.5665, lng: 126.978, airportNote: "直达仁川国际机场", aliases: ["仁川", "明洞"] },
  { name: "济州岛", englishName: "Jeju Island", countryCode: "KR", countryName: "韩国", code: "CJU", lat: 33.4996, lng: 126.5312, airportNote: "直达济州国际机场 · 免签海岛", aliases: ["济州", "西归浦"] },
  { name: "釜山", englishName: "Busan", countryCode: "KR", countryName: "韩国", code: "PUS", lat: 35.1796, lng: 129.0756, airportNote: "直达金海国际机场", aliases: ["海云台"] },

  // Southeast & South Asia
  { name: "曼谷", englishName: "Bangkok", countryCode: "TH", countryName: "泰国", code: "BKK", lat: 13.7563, lng: 100.5018, airportNote: "直达素万那普国际机场", aliases: ["泰国", "华欣", "芭提雅"] },
  { name: "清迈", englishName: "Chiang Mai", countryCode: "TH", countryName: "泰国", code: "CNX", lat: 18.7883, lng: 98.9853, airportNote: "直达机场 · 距古城仅 15 分钟", aliases: ["清莱", "拜县"] },
  { name: "普吉岛", englishName: "Phuket", countryCode: "TH", countryName: "泰国", code: "HKT", lat: 7.8804, lng: 98.3923, airportNote: "直达普吉国际机场", aliases: ["普吉", "斯米兰", "皮皮岛"] },
  { name: "甲米", englishName: "Krabi", countryCode: "TH", countryName: "泰国", code: "KBV", lat: 8.0863, lng: 98.9063, airportNote: "直达甲米机场 · 兰塔岛门户", aliases: ["兰塔岛", "奥南"] },
  { name: "苏梅岛", englishName: "Koh Samui", countryCode: "TH", countryName: "泰国", code: "USM", lat: 9.512, lng: 100.0136, airportNote: "直达苏梅岛机场", aliases: ["涛岛", "帕岸岛"] },
  { name: "新加坡", englishName: "Singapore", countryCode: "SG", countryName: "新加坡", code: "SIN", lat: 1.3521, lng: 103.8198, airportNote: "直达樟宜国际机场", aliases: ["圣淘沙"] },
  { name: "新山", englishName: "Johor Bahru", countryCode: "MY", countryName: "马来西亚", code: "JHB", lat: 1.4927, lng: 103.7414, airportNote: "直达士乃机场，也可飞新加坡樟宜 SIN 过关直达（约 1 小时）", aliases: ["柔佛", "乐高乐园"] },
  { name: "吉隆坡", englishName: "Kuala Lumpur", countryCode: "MY", countryName: "马来西亚", code: "KUL", lat: 3.139, lng: 101.6869, airportNote: "直达吉隆坡国际机场 · 马六甲门户", aliases: ["马六甲", "马来西亚"] },
  { name: "槟城", englishName: "Penang", countryCode: "MY", countryName: "马来西亚", code: "PEN", lat: 5.4164, lng: 100.3327, airportNote: "直达槟城机场", aliases: ["乔治市", "兰卡威"] },
  { name: "亚庇", englishName: "Kota Kinabalu", countryCode: "MY", countryName: "马来西亚", code: "BKI", lat: 5.9804, lng: 116.0735, airportNote: "直达机场 · 沙巴日落海岛门户", aliases: ["沙巴"] },
  { name: "仙本那", englishName: "Semporna", countryCode: "MY", countryName: "马来西亚", code: "TWU", lat: 4.4818, lng: 118.6112, airportNote: "最近机场 · 飞斗湖机场后车程约 1 小时", aliases: ["诗巴丹", "卡帕莱", "马步岛"] },
  { name: "巴厘岛", englishName: "Bali", countryCode: "ID", countryName: "印度尼西亚", code: "DPS", lat: -8.4095, lng: 115.1889, airportNote: "直达伍拉·赖国际机场 · 乌布/库塔/佩尼达岛", aliases: ["乌布", "登巴萨", "巴厘", "龙目岛"] },
  { name: "河内", englishName: "Hanoi", countryCode: "VN", countryName: "越南", code: "HAN", lat: 21.0278, lng: 105.8342, airportNote: "直达机场 · 下龙湾与沙巴门户", aliases: ["下龙湾"] },
  { name: "岘港", englishName: "Da Nang", countryCode: "VN", countryName: "越南", code: "DAD", lat: 16.0544, lng: 108.2022, airportNote: "直达机场 · 距会安古镇约 40 分钟", aliases: ["会安", "顺化"] },
  { name: "芽庄", englishName: "Nha Trang", countryCode: "VN", countryName: "越南", code: "CXR", lat: 12.2388, lng: 109.1967, airportNote: "直达金兰机场 · 去大叻约 3 小时", aliases: ["大叻", "美奈"] },
  { name: "富国岛", englishName: "Phu Quoc", countryCode: "VN", countryName: "越南", code: "PQC", lat: 10.2899, lng: 103.984, airportNote: "直达富国岛机场 · 免签海岛", aliases: ["越南海岛"] },
  { name: "暹粒", englishName: "Siem Reap", countryCode: "KH", countryName: "柬埔寨", code: "SAI", lat: 13.3633, lng: 103.8564, airportNote: "直达吴哥国际机场", aliases: ["吴哥窟"] },
  { name: "琅勃拉邦", englishName: "Luang Prabang", countryCode: "LA", countryName: "老挝", code: "LPQ", lat: 19.8833, lng: 102.1347, airportNote: "直达机场", aliases: ["老挝"] },
  { name: "加德满都", englishName: "Kathmandu", countryCode: "NP", countryName: "尼泊尔", code: "KTM", lat: 27.7172, lng: 85.324, airportNote: "直达国际机场 · 博卡拉与雪山徒步门户", aliases: ["尼泊尔", "博卡拉", "喜马拉雅"] },
  { name: "斯里兰卡", englishName: "Sri Lanka", countryCode: "LK", countryName: "斯里兰卡", code: "CMB", lat: 6.9271, lng: 79.8612, airportNote: "直达科伦坡国际机场 · 康提/加勒门户", aliases: ["科伦坡", "加勒", "康提", "艾拉"] },
  { name: "马尔代夫", englishName: "Maldives", countryCode: "MV", countryName: "马尔代夫", code: "MLE", lat: 4.1755, lng: 73.5093, airportNote: "直达马累国际机场后水飞/快艇上岛", aliases: ["马累"] },

  // Middle East, Caucasus & Africa
  { name: "迪拜", englishName: "Dubai", countryCode: "AE", countryName: "阿联酋", code: "DXB", lat: 25.2048, lng: 55.2708, airportNote: "直达迪拜国际机场", aliases: ["阿联酋", "阿布扎比"] },
  { name: "伊斯坦布尔", englishName: "Istanbul", countryCode: "TR", countryName: "土耳其", code: "IST", lat: 41.0082, lng: 28.9784, airportNote: "直达国际机场", aliases: ["土耳其"] },
  { name: "卡帕多奇亚", englishName: "Cappadocia", countryCode: "TR", countryName: "土耳其", code: "NAV", lat: 38.6431, lng: 34.8289, airportNote: "最近机场 · 内夫谢希尔 NAV（或开塞利 ASR）", aliases: ["格雷梅", "热气球"] },
  { name: "安塔利亚", englishName: "Antalya", countryCode: "TR", countryName: "土耳其", code: "AYT", lat: 36.8969, lng: 30.7133, airportNote: "直达机场 · 费特希耶与地中海公路门户", aliases: ["费特希耶", "卡什"] },
  { name: "第比利斯", englishName: "Tbilisi", countryCode: "GE", countryName: "格鲁吉亚", code: "TBS", lat: 41.7151, lng: 44.8271, airportNote: "直达国际机场 · 卡兹别克高加索门户", aliases: ["格鲁吉亚", "卡兹别克", "巴统"] },
  { name: "阿拉木图", englishName: "Almaty", countryCode: "KZ", countryName: "哈萨克斯坦", code: "ALA", lat: 43.2389, lng: 76.8897, airportNote: "直达国际机场 · 免签雪山草原", aliases: ["哈萨克斯坦"] },
  { name: "撒马尔罕", englishName: "Samarkand", countryCode: "UZ", countryName: "乌兹别克斯坦", code: "TAS", lat: 39.6542, lng: 66.9597, airportNote: "常飞塔什干国际机场后高铁约 2 小时", aliases: ["乌兹别克斯坦", "塔什干", "布哈拉"] },
  { name: "开罗", englishName: "Cairo", countryCode: "EG", countryName: "埃及", code: "CAI", lat: 30.0444, lng: 31.2357, airportNote: "直达国际机场 · 金字塔与尼罗河起点", aliases: ["埃及", "吉萨", "金字塔"] },
  { name: "卢克索", englishName: "Luxor", countryCode: "EG", countryName: "埃及", code: "LXR", lat: 25.6872, lng: 32.6396, airportNote: "直达机场 · 阿斯旺与神庙群", aliases: ["阿斯旺", "红海", "赫尔格达"] },
  { name: "马拉喀什", englishName: "Marrakech", countryCode: "MA", countryName: "摩洛哥", code: "RAK", lat: 31.6295, lng: -7.9811, airportNote: "直达机场 · 撒哈拉沙漠团出发点", aliases: ["摩洛哥", "撒哈拉", "卡萨布兰卡"] },
  { name: "舍夫沙万", englishName: "Chefchaouen", countryCode: "MA", countryName: "摩洛哥", code: "TNG", lat: 35.1688, lng: -5.2636, airportNote: "最近机场 · 飞丹吉尔机场后车程约 2 小时", aliases: ["蓝色小镇", "菲斯"] },
  { name: "开普敦", englishName: "Cape Town", countryCode: "ZA", countryName: "南非", code: "CPT", lat: -33.9249, lng: 18.4241, airportNote: "直达国际机场 · 好望角与花园大道", aliases: ["南非", "好望角"] },
  { name: "肯尼亚", englishName: "Kenya", countryCode: "KE", countryName: "肯尼亚", code: "NBO", lat: -1.2921, lng: 36.8219, airportNote: "直达内罗毕国际机场 · 马赛马拉门户", aliases: ["内罗毕", "马赛马拉", "东非大迁徙"] },
  { name: "毛里求斯", englishName: "Mauritius", countryCode: "MU", countryName: "毛里求斯", code: "MRU", lat: -20.3484, lng: 57.5522, airportNote: "直达国际机场 · 免签海岛", aliases: ["路易港"] },
  { name: "塞舌尔", englishName: "Seychelles", countryCode: "SC", countryName: "塞舌尔", code: "SEZ", lat: -4.6796, lng: 55.492, airportNote: "直达国际机场 · 免签海岛", aliases: ["马埃岛", "拉迪格岛"] },

  // Europe
  { name: "巴黎", englishName: "Paris", countryCode: "FR", countryName: "法国", code: "CDG", lat: 48.8566, lng: 2.3522, airportNote: "直达戴高乐国际机场", aliases: ["法国", "圣米歇尔山"] },
  { name: "尼斯", englishName: "Nice", countryCode: "FR", countryName: "法国", code: "NCE", lat: 43.7102, lng: 7.262, airportNote: "直达机场 · 蔚蓝海岸/摩纳哥/埃兹门户", aliases: ["南法", "蔚蓝海岸", "摩纳哥", "戛纳", "芒通"] },
  { name: "普罗旺斯", englishName: "Provence", countryCode: "FR", countryName: "法国", code: "MRS", lat: 43.9493, lng: 4.8055, airportNote: "最近机场 · 飞马赛普罗旺斯机场后约 1 小时", aliases: ["阿维尼翁", "薰衣草", "马赛"] },
  { name: "伦敦", englishName: "London", countryCode: "GB", countryName: "英国", code: "LHR", lat: 51.5072, lng: -0.1276, airportNote: "直达希思罗国际机场", aliases: ["英国", "牛津", "剑桥", "科茨沃尔德"] },
  { name: "利兹", englishName: "Leeds", countryCode: "GB", countryName: "英国", code: "LBA", lat: 53.8008, lng: -1.5491, airportNote: "直达利兹布拉德福德机场，或飞曼彻斯特 MAN 火车约 1 小时", aliases: ["约克郡", "约克"] },
  { name: "爱丁堡", englishName: "Edinburgh", countryCode: "GB", countryName: "英国", code: "EDI", lat: 55.9533, lng: -3.1883, airportNote: "直达机场 · 苏格兰高地起点", aliases: ["苏格兰", "苏格兰高地", "天空岛"] },
  { name: "罗马", englishName: "Rome", countryCode: "IT", countryName: "意大利", code: "FCO", lat: 41.9028, lng: 12.4964, airportNote: "直达菲乌米奇诺国际机场", aliases: ["意大利", "梵蒂冈"] },
  { name: "佛罗伦萨", englishName: "Florence", countryCode: "IT", countryName: "意大利", code: "FLR", lat: 43.7696, lng: 11.2558, airportNote: "直达机场（或飞罗马/米兰高铁约 1.5 小时）", aliases: ["托斯卡纳", "锡耶纳"] },
  { name: "威尼斯", englishName: "Venice", countryCode: "IT", countryName: "意大利", code: "VCE", lat: 45.4408, lng: 12.3155, airportNote: "直达马可波罗国际机场", aliases: ["水城"] },
  { name: "多洛米蒂", englishName: "Dolomites", countryCode: "IT", countryName: "意大利", code: "VCE", lat: 46.5405, lng: 12.1357, airportNote: "最近大机场 · 飞威尼斯 VCE 后车程约 2.5 小时", aliases: ["科尔蒂纳", "刀背山", "富内斯"] },
  { name: "五渔村", englishName: "Cinque Terre", countryCode: "IT", countryName: "意大利", code: "PSA", lat: 44.1461, lng: 9.6439, airportNote: "最近机场 · 飞比萨 PSA（或米兰 MXP）后火车约 1.5 小时", aliases: ["比萨", "拉斯佩齐亚"] },
  { name: "阿马尔菲", englishName: "Amalfi Coast", countryCode: "IT", countryName: "意大利", code: "NAP", lat: 40.634, lng: 14.6027, airportNote: "最近机场 · 飞那不勒斯 NAP 后车程约 1.5 小时", aliases: ["波西塔诺", "那不勒斯", "卡普里岛", "庞贝"] },
  { name: "西西里岛", englishName: "Sicily", countryCode: "IT", countryName: "意大利", code: "CTA", lat: 37.5999, lng: 14.0154, airportNote: "最近主要机场 · 卡塔尼亚（陶尔米纳门户）", aliases: ["陶尔米纳", "巴勒莫", "卡塔尼亚"] },
  { name: "米兰", englishName: "Milan", countryCode: "IT", countryName: "意大利", code: "MXP", lat: 45.4642, lng: 9.19, airportNote: "直达马尔彭萨国际机场 · 科莫湖门户", aliases: ["科莫湖"] },
  { name: "巴塞罗那", englishName: "Barcelona", countryCode: "ES", countryName: "西班牙", code: "BCN", lat: 41.3874, lng: 2.1686, airportNote: "直达国际机场", aliases: ["西班牙", "高迪"] },
  { name: "马德里", englishName: "Madrid", countryCode: "ES", countryName: "西班牙", code: "MAD", lat: 40.4168, lng: -3.7038, airportNote: "直达国际机场 · 托莱多/塞哥维亚门户", aliases: ["托莱多"] },
  { name: "塞维利亚", englishName: "Seville", countryCode: "ES", countryName: "西班牙", code: "SVQ", lat: 37.3891, lng: -5.9845, airportNote: "直达机场 · 安达卢西亚与龙达门户", aliases: ["格拉纳达", "龙达", "安达卢西亚", "科尔多瓦"] },
  { name: "里斯本", englishName: "Lisbon", countryCode: "PT", countryName: "葡萄牙", code: "LIS", lat: 38.7223, lng: -9.1393, airportNote: "直达国际机场 · 辛特拉与罗卡角门户", aliases: ["葡萄牙", "辛特拉"] },
  { name: "波尔图", englishName: "Porto", countryCode: "PT", countryName: "葡萄牙", code: "OPO", lat: 41.1579, lng: -8.6291, airportNote: "直达国际机场", aliases: ["杜罗河谷"] },
  { name: "苏黎世", englishName: "Zurich", countryCode: "CH", countryName: "瑞士", code: "ZRH", lat: 47.3769, lng: 8.5417, airportNote: "直达国际机场 · 瑞士全景火车门户", aliases: ["瑞士", "卢塞恩"] },
  { name: "因特拉肯", englishName: "Interlaken", countryCode: "CH", countryName: "瑞士", code: "ZRH", lat: 46.6863, lng: 7.8632, airportNote: "最近国际机场 · 飞苏黎世后火车约 2 小时直达", aliases: ["少女峰", "格林德瓦", "劳特布龙嫩", "龙疆"] },
  { name: "采尔马特", englishName: "Zermatt", countryCode: "CH", countryName: "瑞士", code: "GVA", lat: 46.0207, lng: 7.7491, airportNote: "最近国际机场 · 飞日内瓦或苏黎世后火车约 3.5 小时", aliases: ["马特洪峰", "策马特"] },
  { name: "维也纳", englishName: "Vienna", countryCode: "AT", countryName: "奥地利", code: "VIE", lat: 48.2082, lng: 16.3738, airportNote: "直达国际机场", aliases: ["奥地利"] },
  { name: "哈尔施塔特", englishName: "Hallstatt", countryCode: "AT", countryName: "奥地利", code: "SZG", lat: 47.5622, lng: 13.6493, airportNote: "最近机场 · 飞萨尔茨堡 SZG 后约 1.2 小时（或飞维也纳/慕尼黑）", aliases: ["萨尔茨堡", "国王湖"] },
  { name: "布拉格", englishName: "Prague", countryCode: "CZ", countryName: "捷克", code: "PRG", lat: 50.0755, lng: 14.4378, airportNote: "直达国际机场 · CK 小镇门户", aliases: ["捷克", "克鲁姆洛夫"] },
  { name: "布达佩斯", englishName: "Budapest", countryCode: "HU", countryName: "匈牙利", code: "BUD", lat: 47.4979, lng: 19.0402, airportNote: "直达国际机场", aliases: ["匈牙利", "多瑙河"] },
  { name: "慕尼黑", englishName: "Munich", countryCode: "DE", countryName: "德国", code: "MUC", lat: 48.1351, lng: 11.582, airportNote: "直达国际机场 · 新天鹅堡门户", aliases: ["德国", "新天鹅堡", "柏林"] },
  { name: "阿姆斯特丹", englishName: "Amsterdam", countryCode: "NL", countryName: "荷兰", code: "AMS", lat: 52.3676, lng: 4.9041, airportNote: "直达史基浦机场 · 羊角村门户", aliases: ["荷兰", "羊角村"] },
  { name: "圣托里尼", englishName: "Santorini", countryCode: "GR", countryName: "希腊", code: "JTR", lat: 36.3932, lng: 25.4615, airportNote: "直达圣托里尼机场 · 爱琴海悬崖日落", aliases: ["伊亚", "爱琴海", "希腊"] },
  { name: "雅典", englishName: "Athens", countryCode: "GR", countryName: "希腊", code: "ATH", lat: 37.9838, lng: 23.7275, airportNote: "直达国际机场 · 跳岛门户", aliases: ["卫城", "米科诺斯", "扎金索斯"] },
  { name: "杜布罗夫尼克", englishName: "Dubrovnik", countryCode: "HR", countryName: "克罗地亚", code: "DBV", lat: 42.6507, lng: 18.0944, airportNote: "直达机场 · 亚得里亚海君临城", aliases: ["克罗地亚"] },
  { name: "冰岛", englishName: "Iceland", countryCode: "IS", countryName: "冰岛", code: "KEF", lat: 64.1466, lng: -21.9426, airportNote: "直达凯夫拉维克国际机场 · 雷克雅未克/黄金圈门户", aliases: ["雷克雅未克", "冰河湖", "黑沙滩", "蓝湖", "极光"] },
  { name: "法罗群岛", englishName: "Faroe Islands", countryCode: "FO", countryName: "法罗群岛", code: "FAE", lat: 62.0117, lng: -6.7716, airportNote: "直达沃格机场（常经哥本哈根转机）", aliases: ["北大西洋"] },
  { name: "特罗姆瑟", englishName: "Tromso", countryCode: "NO", countryName: "挪威", code: "TOS", lat: 69.6492, lng: 18.9553, airportNote: "直达北极圈极光门户机场", aliases: ["挪威极光", "北极圈"] },
  { name: "罗弗敦群岛", englishName: "Lofoten Islands", countryCode: "NO", countryName: "挪威", code: "EVE", lat: 68.2086, lng: 13.882, airportNote: "最近大机场 · 飞纳尔维克 EVE 后驾车上岛", aliases: ["罗弗敦", "挪威", "雷讷"] },
  { name: "卑尔根", englishName: "Bergen", countryCode: "NO", countryName: "挪威", code: "BGO", lat: 60.3913, lng: 5.3221, airportNote: "直达机场 · 挪威峡湾门户", aliases: ["峡湾", "松恩峡湾", "弗洛姆", "奥斯陆"] },
  { name: "哥本哈根", englishName: "Copenhagen", countryCode: "DK", countryName: "丹麦", code: "CPH", lat: 55.6761, lng: 12.5683, airportNote: "直达国际机场", aliases: ["丹麦"] },
  { name: "斯德哥尔摩", englishName: "Stockholm", countryCode: "SE", countryName: "瑞典", code: "ARN", lat: 59.3293, lng: 18.0686, airportNote: "直达阿兰达国际机场", aliases: ["瑞典"] },
  { name: "罗瓦涅米", englishName: "Rovaniemi", countryCode: "FI", countryName: "芬兰", code: "RVN", lat: 66.5039, lng: 25.7294, airportNote: "直达机场 · 圣诞老人村与拉普兰极光", aliases: ["芬兰", "拉普兰", "赫尔辛基"] },
  { name: "都柏林", englishName: "Dublin", countryCode: "IE", countryName: "爱尔兰", code: "DUB", lat: 53.3498, lng: -6.2603, airportNote: "直达国际机场 · 莫赫悬崖门户", aliases: ["爱尔兰"] },

  // Americas & Oceania
  { name: "纽约", englishName: "New York", countryCode: "US", countryName: "美国", code: "JFK", lat: 40.7128, lng: -74.006, airportNote: "直达肯尼迪国际机场", aliases: ["曼哈顿"] },
  { name: "旧金山", englishName: "San Francisco", countryCode: "US", countryName: "美国", code: "SFO", lat: 37.7749, lng: -122.4194, airportNote: "直达国际机场 · 一号公路与优胜美地起点", aliases: ["一号公路", "优胜美地"] },
  { name: "洛杉矶", englishName: "Los Angeles", countryCode: "US", countryName: "美国", code: "LAX", lat: 34.0522, lng: -118.2437, airportNote: "直达国际机场", aliases: ["加州", "好莱坞"] },
  { name: "西雅图", englishName: "Seattle", countryCode: "US", countryName: "美国", code: "SEA", lat: 47.6062, lng: -122.3321, airportNote: "直达国际机场 · 雷尼尔雪山门户", aliases: ["奥林匹克公园"] },
  { name: "黄石国家公园", englishName: "Yellowstone", countryCode: "US", countryName: "美国", code: "BZN", lat: 44.428, lng: -110.5885, airportNote: "最近机场 · 飞博兹曼 BZN 后车程约 1.5 小时", aliases: ["黄石", "大提顿"] },
  { name: "夏威夷", englishName: "Hawaii", countryCode: "US", countryName: "美国", code: "HNL", lat: 21.3069, lng: -157.8583, airportNote: "直达火奴鲁鲁国际机场 · 欧胡岛/茂宜岛门户", aliases: ["火奴鲁鲁", "檀香山", "茂宜岛"] },
  { name: "阿拉斯加", englishName: "Alaska", countryCode: "US", countryName: "美国", code: "FAI", lat: 64.8378, lng: -147.7164, airportNote: "直达费尔班克斯极光机场", aliases: ["费尔班克斯", "安克雷奇"] },
  { name: "温哥华", englishName: "Vancouver", countryCode: "CA", countryName: "加拿大", code: "YVR", lat: 49.2827, lng: -123.1207, airportNote: "直达国际机场", aliases: ["加拿大", "维多利亚"] },
  { name: "班夫", englishName: "Banff", countryCode: "CA", countryName: "加拿大", code: "YYC", lat: 51.1784, lng: -115.5708, airportNote: "最近机场 · 飞卡尔加里 YYC 后车程约 1.5 小时", aliases: ["班夫国家公园", "露易丝湖", "落基山", "贾斯珀"] },
  { name: "坎昆", englishName: "Cancun", countryCode: "MX", countryName: "墨西哥", code: "CUN", lat: 21.1619, lng: -86.8515, airportNote: "直达机场 · 玛雅遗迹与加勒比海", aliases: ["墨西哥", "图卢姆", "墨西哥城"] },
  { name: "马丘比丘", englishName: "Machu Picchu", countryCode: "PE", countryName: "秘鲁", code: "CUZ", lat: -13.1631, lng: -72.545, airportNote: "最近机场 · 飞库斯科 CUZ 后乘观光火车前往", aliases: ["秘鲁", "库斯科", "利马"] },
  { name: "乌斯怀亚", englishName: "Ushuaia", countryCode: "AR", countryName: "阿根廷", code: "USH", lat: -54.8019, lng: -68.303, airportNote: "直达世界尽头机场 · 南极船起点", aliases: ["阿根廷", "火地岛", "巴塔哥尼亚", "南极"] },
  { name: "悉尼", englishName: "Sydney", countryCode: "AU", countryName: "澳大利亚", code: "SYD", lat: -33.8688, lng: 151.2093, airportNote: "直达国际机场", aliases: ["澳大利亚", "澳洲"] },
  { name: "墨尔本", englishName: "Melbourne", countryCode: "AU", countryName: "澳大利亚", code: "MEL", lat: -37.8136, lng: 144.9631, airportNote: "直达国际机场 · 大洋路自驾起点", aliases: ["大洋路", "十二门徒"] },
  { name: "大堡礁", englishName: "Great Barrier Reef", countryCode: "AU", countryName: "澳大利亚", code: "CNS", lat: -16.9186, lng: 145.7781, airportNote: "最近机场 · 飞凯恩斯 CNS 出海", aliases: ["凯恩斯", "圣灵群岛"] },
  { name: "塔斯马尼亚", englishName: "Tasmania", countryCode: "AU", countryName: "澳大利亚", code: "HBA", lat: -42.8821, lng: 147.3272, airportNote: "直达霍巴特机场 · 摇篮山与酒杯湾门户", aliases: ["霍巴特", "摇篮山"] },
  { name: "皇后镇", englishName: "Queenstown", countryCode: "NZ", countryName: "新西兰", code: "ZQN", lat: -45.0312, lng: 168.6626, airportNote: "直达机场 · 新西兰南岛核心", aliases: ["新西兰", "瓦纳卡", "米尔福德峡湾"] },
  { name: "特卡波湖", englishName: "Lake Tekapo", countryCode: "NZ", countryName: "新西兰", code: "CHC", lat: -44.0047, lng: 170.4771, airportNote: "最近国际机场 · 飞基督城 CHC 后车程约 3 小时", aliases: ["基督城", "库克山", "南岛星空"] },
  { name: "奥克兰", englishName: "Auckland", countryCode: "NZ", countryName: "新西兰", code: "AKL", lat: -36.8485, lng: 174.7633, airportNote: "直达国际机场 · 新西兰北岛门户", aliases: ["霍比屯"] },
  { name: "斐济", englishName: "Fiji", countryCode: "FJ", countryName: "斐济", code: "NAN", lat: -17.7765, lng: 177.4356, airportNote: "直达楠迪国际机场 · 免签南太平洋海岛", aliases: ["楠迪"] },
  { name: "大溪地", englishName: "Tahiti", countryCode: "PF", countryName: "法属波利尼西亚", code: "PPT", lat: -17.6509, lng: -149.426, airportNote: "直达帕皮提国际机场 · 波拉波拉岛中转", aliases: ["波拉波拉", "博拉博拉"] },
];

const curatedByCode = new Map();
for (const item of CURATED_DESTINATIONS) {
  if (!curatedByCode.has(item.code)) {
    curatedByCode.set(item.code, item);
  }
}

export function formatCuratedPlace(entry) {
  const airport = getAirportInfo(entry.code);
  const distanceKm = airport
    ? Math.round(haversineKm(entry.lat, entry.lng, airport.lat, airport.lng))
    : undefined;
  return {
    code: entry.code,
    name: entry.name,
    englishName: entry.englishName,
    countryCode: entry.countryCode,
    countryName: entry.countryName,
    coordinates: { lat: entry.lat, lng: entry.lng },
    type: "city",
    airportName: airport?.zhName || `${entry.name}机场`,
    airportNote:
      entry.airportNote ||
      (distanceKm != null && distanceKm > 25
        ? `最近机场 · 直线约 ${distanceKm} km`
        : "直达机场"),
    airportDistanceKm: distanceKm,
    airportMatched: true,
  };
}

export function searchCuratedPlaces(query) {
  const normalized = String(query || "").trim().toLowerCase();
  if (!normalized) return [];

  const scored = [];
  for (const entry of CURATED_DESTINATIONS) {
    const nameLower = entry.name.toLowerCase();
    const enLower = entry.englishName.toLowerCase();
    const codeLower = entry.code.toLowerCase();
    const countryLower = entry.countryName.toLowerCase();
    const aliasesLower = (entry.aliases || []).map((a) => a.toLowerCase());

    let score = 0;
    if (nameLower === normalized || enLower === normalized || codeLower === normalized) {
      score = 100;
    } else if (aliasesLower.some((a) => a === normalized)) {
      score = 95;
    } else if (nameLower.startsWith(normalized) || enLower.startsWith(normalized)) {
      score = 88;
    } else if (aliasesLower.some((a) => a.startsWith(normalized))) {
      score = 82;
    } else if (nameLower.includes(normalized) || enLower.includes(normalized)) {
      score = 74;
    } else if (aliasesLower.some((a) => a.includes(normalized))) {
      score = 68;
    } else if (countryLower === normalized) {
      score = 60;
    } else if (countryLower.includes(normalized)) {
      score = 45;
    }

    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ entry }) => formatCuratedPlace(entry));
}

function hasCjk(text) {
  return /[\u3400-\u9fff]/.test(String(text || ""));
}

async function fetchTravelpayouts(query, locale) {
  const endpoint = new URL("https://autocomplete.travelpayouts.com/places2");
  endpoint.searchParams.set("term", query);
  endpoint.searchParams.set("locale", locale);
  endpoint.searchParams.append("types[]", "city");
  endpoint.searchParams.append("types[]", "airport");
  const response = await fetch(endpoint, {
    headers: { "Accept-Encoding": "identity" },
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) return [];
  const body = await response.json().catch(() => []);
  return Array.isArray(body) ? body : [];
}

async function fetchNominatim(query) {
  const endpoint = new URL("https://nominatim.openstreetmap.org/search");
  endpoint.searchParams.set("q", query);
  endpoint.searchParams.set("format", "jsonv2");
  endpoint.searchParams.set("addressdetails", "1");
  endpoint.searchParams.set("namedetails", "1");
  endpoint.searchParams.set("limit", "4");
  const response = await fetch(endpoint, {
    headers: {
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
      "User-Agent": "weizhi-travel-atlas/2.0 (personal local atlas)",
    },
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) return [];
  const body = await response.json().catch(() => []);
  return Array.isArray(body) ? body : [];
}

export async function searchAllPlaces(rawQuery, { allowNetwork = true } = {}) {
  const query = String(rawQuery || "").trim();
  if (!query) return [];

  const localResults = searchCuratedPlaces(query);
  // If we have strong curated matches and query is short (1 char), return instantly.
  if (!allowNetwork || (query.length < 2 && localResults.length > 0)) {
    return localResults;
  }

  const results = [...localResults];
  const seenKeys = new Set(
    localResults.map((item) => `${item.name.toLowerCase()}::${item.code}`),
  );

  // Enrich with Travelpayouts (Chinese + English) when local matches are few.
  if (results.length < 5) {
    try {
      const [zhList, enList] = await Promise.all([
        fetchTravelpayouts(query, "zh").catch(() => []),
        fetchTravelpayouts(query, "en").catch(() => []),
      ]);
      const enByCode = new Map(
        enList.map((item) => [String(item.code || "").toUpperCase(), item]),
      );
      const mergedSource = zhList.length > 0 ? zhList : enList;

      for (const place of mergedSource.slice(0, 6)) {
        const code = String(place.code || "").toUpperCase();
        if (!/^[A-Z]{3}$/.test(code)) continue;
        const lat = Number(place.coordinates?.lat ?? place.lat);
        const lng = Number(place.coordinates?.lon ?? place.coordinates?.lng ?? place.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

        const enRecord = enByCode.get(code);
        const knownCurated = curatedByCode.get(code);
        const knownAirport = getAirportInfo(code);

        const rawZh =
          place.name_translations?.zh_cn ||
          place.name_translations?.zh ||
          (hasCjk(place.name) ? place.name : "") ||
          knownCurated?.name ||
          "";
        const rawEn =
          enRecord?.name ||
          place.name_translations?.en ||
          (!hasCjk(place.name) ? place.name : "") ||
          knownCurated?.englishName ||
          "";
        const primaryName = String(rawZh || rawEn || code).trim();
        const englishName = String(rawEn || primaryName).trim();

        const key = `${primaryName.toLowerCase()}::${code}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        results.push({
          code,
          name: primaryName,
          englishName,
          countryCode: String(place.country_code || knownAirport?.countryCode || "").toUpperCase(),
          countryName: String(place.country_name || knownAirport?.countryZh || ""),
          coordinates: { lat, lng },
          type: place.type === "airport" ? "airport" : "city",
          airportName:
            knownAirport?.zhName ||
            (place.type === "airport" ? primaryName : `${primaryName}机场`),
          airportNote:
            place.type === "airport"
              ? "机场直达"
              : "城市航空枢纽",
          airportMatched: false,
        });
      }
    } catch {
      // Keep local results gracefully.
    }
  }

  // Fallback for scenic spots / small towns without airports: geocode via Nominatim and auto-match nearest airport!
  if (results.length < 3 && query.length >= 2) {
    try {
      const geoItems = await fetchNominatim(query);
      for (const item of geoItems) {
        const lat = Number(item.lat);
        const lng = Number(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const nearest = findNearestAirport(lat, lng);
        if (!nearest) continue;

        const nd = item.namedetails || {};
        const zhName =
          nd["name:zh-Hans"] ||
          nd["name:zh-CN"] ||
          nd["name:zh"] ||
          (hasCjk(item.name) ? item.name : "") ||
          (hasCjk(query) ? query : "");
        const enName =
          nd["name:en"] ||
          nd["int_name"] ||
          (!hasCjk(item.name) ? item.name : "") ||
          "";
        const primaryName = String(zhName || item.name || query).trim();
        const englishName = String(enName || primaryName).trim();
        const countryCode = String(
          item.address?.country_code || nearest.countryCode || "",
        ).toUpperCase();
        const countryName = String(item.address?.country || nearest.countryZh || "");

        const key = `${primaryName.toLowerCase()}::${nearest.code}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        results.push({
          code: nearest.code,
          name: primaryName,
          englishName,
          countryCode,
          countryName,
          coordinates: { lat, lng },
          type: "city",
          airportName: nearest.zhName,
          airportNote: buildArrivalRoutePlan(primaryName, nearest),
          airportDistanceKm: nearest.distanceKm,
          airportMatched: true,
        });
      }
    } catch {
      // Graceful offline fallback.
    }
  }

  return results.slice(0, 8);
}
