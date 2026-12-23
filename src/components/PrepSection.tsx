const reminders = [
  {
    number: "01",
    title: "给海拔留出时间",
    text: "抵达高原后放慢节奏，预留适应日；有基础疾病或身体不适，先咨询专业医生。",
  },
  {
    number: "02",
    title: "天气要分层穿",
    text: "高原昼夜温差和紫外线都更明显。防风外层、保暖中层、防晒与补水，比“同款穿搭”更重要。",
  },
  {
    number: "03",
    title: "尊重当地生活",
    text: "遵守宗教礼仪和拍摄边界。寺院、村庄与居民生活不是旅行布景，先询问，再举起相机。",
  },
  {
    number: "04",
    title: "只信最新官方信息",
    text: "开放状态、交通、天气、边防与预约规则会变化。出发前以景区和当地官方公告为准。",
  },
];

export function PrepSection() {
  return (
    <section className="prep" id="prep" aria-labelledby="prep-title">
      <div className="section prep__inner">
        <div className="prep__intro">
          <p className="section-index">05 / 出发之前</p>
          <h2 id="prep-title">
            路可以追，
            <br />
            安全不能猜。
          </h2>
          <p>
            这里是通用旅行提醒，不属于节目已发生的时间线。
            节目里的路线灵感，需要加上现实中的准备。
          </p>
          <p className="prep__note">
            高海拔旅行存在风险。身体情况、天气与道路条件请以专业意见和官方信息为准。
          </p>
        </div>
        <ol className="prep-list">
          {reminders.map((item) => (
            <li key={item.number}>
              <span className="prep-list__number">{item.number}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
