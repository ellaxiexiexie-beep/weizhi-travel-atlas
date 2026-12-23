const facts = [
  { value: "04", label: "个公开站点" },
  { value: "05", label: "个已公开场景" },
  { value: "01", label: "个明确期数" },
];

export function FactsBar() {
  return (
    <aside className="facts-bar" aria-label="节目公开信息">
      <p className="facts-bar__note">
        <span>只写节目公开事实</span>
        逐日天数暂未公开
      </p>
      <div className="facts-bar__items">
        {facts.map((fact) => (
          <div className="fact" key={fact.label}>
            <strong>{fact.value}</strong>
            <span>{fact.label}</span>
          </div>
        ))}
      </div>
      <p className="facts-bar__route">张掖 → 拉萨 → 波密 → 林芝</p>
    </aside>
  );
}
