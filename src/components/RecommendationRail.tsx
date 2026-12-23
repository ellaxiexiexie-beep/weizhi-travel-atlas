import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { ApiMeta, FlightSnapshot } from "../types";
import type { ScoredDestination } from "../lib/scoring";
import { recommendationCopy } from "../lib/scoring";
import type { PriceEvaluation } from "../lib/budget";
import {
  getRecommendedAirports,
  mergeAirportComparisons,
} from "../lib/airports";
import {
  formatTransitBadge,
  resolveConnectionsFor,
} from "../lib/connections";
import { daysBetween, formatShortDate } from "../lib/date";
import {
  isFlightMonitored,
  secondaryEnglishName,
} from "../lib/destination";
import {
  getKindInfo,
  type DestinationKind,
} from "../lib/destinationKind";
import { getDestinationVisual } from "../lib/destinationPhotos";
import {
  isRecommendedMonth,
  seasonMonthLabel,
} from "../lib/season";
import {
  PlaneIcon,
  PlusIcon,
  RefreshIcon,
} from "./AtlasIcons";

interface RecommendationRailProps {
  recommendations: ScoredDestination[];
  flights: Record<string, FlightSnapshot>;
  meta: ApiMeta;
  selectedId: string | null;
  isRefreshingAll: boolean;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRefreshAll: () => void;
}

function priceText(price: PriceEvaluation): string {
  if (price.currentPriceCny) {
    return `¥${price.currentPriceCny.toLocaleString("zh-CN")}`;
  }
  return "价格待刷新";
}

function priceDetail(price: PriceEvaluation, isSweetSpot: boolean): string {
  if (price.state === "deal") {
    return price.savingCny
      ? `低于常价 ${price.savingPercent}% · 省 ¥${price.savingCny.toLocaleString("zh-CN")}`
      : "低于同期历史均价";
  }
  if (price.state === "regular") {
    return "接近同期历史均价";
  }
  if (price.state === "price-unknown") {
    if (isSweetSpot) return "日期与价格双优";
    return price.sampleCount > 0
      ? `已有 ${price.sampleCount} 个基准样本`
      : "等待机票刷新";
  }
  return `近 90 天 ${price.sampleCount} 个样本`;
}

export function RecommendationRail({
  recommendations,
  flights,
  meta,
  selectedId,
  isRefreshingAll,
  onSelect,
  onAdd,
  onRefreshAll,
}: RecommendationRailProps) {
  const allDestinations = useMemo(
    () => recommendations.map((item) => item.destination),
    [recommendations],
  );

  const [kindFilter, setKindFilter] = useState<DestinationKind | "all">("all");
  const railRef = useRef<HTMLElement | null>(null);

  const monitored = recommendations.filter((item) =>
    isFlightMonitored(item.destination),
  );
  const archived = recommendations.filter(
    (item) => !isFlightMonitored(item.destination),
  );

  const kindCounts = useMemo(() => {
    const counts: Record<DestinationKind, number> = {
      spot: 0,
      city: 0,
      region: 0,
      country: 0,
    };
    for (const item of monitored) {
      counts[getKindInfo(item.destination).kind] += 1;
    }
    return counts;
  }, [monitored]);

  const visibleMonitored = useMemo(
    () =>
      kindFilter === "all"
        ? monitored
        : monitored.filter(
            (item) => getKindInfo(item.destination).kind === kindFilter,
          ),
    [kindFilter, monitored],
  );

  useEffect(() => {
    const root = railRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (nodes.length === 0) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      for (const node of nodes) node.classList.add("is-revealed");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    for (const node of nodes) {
      if (!node.classList.contains("is-revealed")) {
        observer.observe(node);
      }
    }

    return () => observer.disconnect();
  }, [kindFilter, visibleMonitored.length, archived.length]);

  return (
    <aside
      ref={railRef}
      className="recommendation-rail"
      aria-labelledby="recommendation-title"
    >
      <header className="rail-header" data-reveal="">
        <p className="rail-count">
          未启程票根 · {String(monitored.length).padStart(2, "0")} 张 · 含税往返参考价
        </p>
        <h2 id="recommendation-title">
          此刻，哪里
          <br />
          值得出发
        </h2>
        <p>
          所有价格均为按合适天数查询的「往返」含税参考价，日期正当时且价格合适的排在最前。国家、地区、城市与景点统一以票根展示，具体景点会用陶土棕标签与抵达规划突出标注。
        </p>
      </header>

      {monitored.length > 0 && (
        <div
          className="rail-kind-filters"
          role="tablist"
          aria-label="按目的地层级筛选"
          data-reveal=""
        >
          {(
            [
              ["all", `全部 (${monitored.length})`],
              ["spot", `✦ 景点 (${kindCounts.spot})`],
              ["city", `城市 (${kindCounts.city})`],
              ["region", `地区 (${kindCounts.region})`],
              ["country", `国家 (${kindCounts.country})`],
            ] as const
          )
            .filter(([key]) => key === "all" || kindCounts[key] > 0)
            .map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={kindFilter === key}
                className={`rail-kind-pill${kindFilter === key ? " is-active" : ""}${key === "spot" ? " is-spot-pill" : ""}`}
                onClick={() => setKindFilter(key)}
              >
                {label}
              </button>
            ))}
        </div>
      )}

      {monitored.length === 0 ? (
        <div className="rail-empty">
          <PlaneIcon />
          <h3>
            {archived.length > 0
              ? "当前没有开启机票监测的目的地"
              : "还没有可比较的目的地"}
          </h3>
          <p>
            {archived.length > 0
              ? "已走过的地方如需重新追踪机票，可在档案里选择「再去一次」。"
              : "钉下一处想去的地方，季节、最近机场和机票价格会自动判断。"}
          </p>
          <button className="text-button" type="button" onClick={onAdd}>
            <PlusIcon />
            添加目的地
          </button>
        </div>
      ) : (
        <div className="recommendation-list" key={kindFilter}>
          {visibleMonitored.map((item, index) => {
            const destination = item.destination;
            const snapshot = flights[destination.id];
            const secondaryEn = secondaryEnglishName(destination);
            const kindInfo = getKindInfo(destination);
            const isSpot = kindInfo.kind === "spot";
            const copy = recommendationCopy[item.state];
            const currentMonth = new Date().getMonth() + 1;
            const inSeason = isRecommendedMonth(
              item.seasonProfile,
              currentMonth,
            );
            const isSweetSpot =
              inSeason && Boolean(item.bestOption) && item.priceFit >= 0.72;
            const isTopPick = index === 0 && kindFilter === "all" && isSweetSpot;
            const price = priceText(item.priceProfile);
            const tripDays = item.bestOption
              ? daysBetween(
                  item.bestOption.departureDate,
                  item.bestOption.returnDate,
                )
              : destination.preferredDays[0] || snapshot?.tripLengthDays || 5;
            const isRevisit =
              destination.status === "visited" && Boolean(destination.revisit);
            const connections = resolveConnectionsFor(
              destination,
              allDestinations,
            );
            const visual = getDestinationVisual(destination);
            const airportProfile = getRecommendedAirports(destination);
            const mergedAirports = mergeAirportComparisons(
              destination,
              snapshot,
            );
            const originCode = destination.originAirports[0] || "HGH";
            const lowestLiveAirport = mergedAirports.find(
              (a) => a.livePriceCny != null,
            );

            const colIndex = index < 2 ? index : (index - 2) % 3;
            return (
              <button
                className={`recommendation-card ticket-card ${selectedId === destination.id ? "is-selected" : ""} ${isTopPick ? "is-top-pick" : ""} ${isSpot ? "is-spot-card" : ""}`}
                key={destination.id}
                type="button"
                data-reveal=""
                style={
                  {
                    "--reveal-delay": `${colIndex * 65}ms`,
                  } as CSSProperties
                }
                onClick={() => onSelect(destination.id)}
              >
                {/* Top Scenic Photo Banner (Intact Un-torn Ticket Top) */}
                <span
                  className="ticket-card__photo"
                  style={{ backgroundImage: visual.fallbackGradient }}
                >
                  {visual.photoUrl && (
                    <img
                      src={visual.photoUrl}
                      alt={destination.name}
                      loading="lazy"
                    />
                  )}
                  <span className="ticket-card__photo-scrim" aria-hidden="true" />
                  <span className="ticket-card__photo-top">
                    <span className="ticket-card__route-group">
                      <span className="ticket-card__route">
                        {originCode} ⇄ {destination.placeCode}
                      </span>
                      <span
                        className={`ticket-card__kind-tag is-${kindInfo.kind}`}
                      >
                        {isSpot ? `✦ ${kindInfo.label}` : kindInfo.label}
                      </span>
                    </span>
                    <span className="ticket-card__badges">
                      {isTopPick ? (
                        <em className="ticket-card__pick-badge is-prime">
                          此刻最推荐
                        </em>
                      ) : isSweetSpot ? (
                        <em className="ticket-card__pick-badge">
                          日期价格双优
                        </em>
                      ) : null}
                      <span className="ticket-card__rank-pill">
                        {String(index + 1).padStart(2, "0")} · {item.score}分
                      </span>
                    </span>
                  </span>
                  <span className="ticket-card__photo-bottom">
                    <span className="ticket-card__title-row">
                      <strong className="ticket-card__title">
                        {destination.name}
                      </strong>
                      {isRevisit && (
                        <em className="ticket-card__revisit-stamp">
                          复飞 · 再去一次
                        </em>
                      )}
                    </span>
                    <span className="ticket-card__subtitle">
                      {kindInfo.context ? `${kindInfo.context} · ` : ""}
                      {secondaryEn ? `${secondaryEn} · ` : ""}
                      {visual.tagline}
                    </span>
                  </span>
                </span>

                {/* Perforated Boarding-Pass Tear Line with Side Notches */}
                <span className="ticket-card__perforation" aria-hidden="true">
                  <span className="ticket-card__perforation-line" />
                </span>

                {/* Boarding Pass Data Section */}
                <span className="ticket-card__body">
                  <span className="recommendation-card__facts">
                    <span>
                      <strong className="ticket-card__price-line">
                        {price}
                        <em className="ticket-card__trip-pill">
                          往返 {tripDays} 天
                        </em>
                      </strong>
                      <small>
                        {item.bestOption
                          ? `${formatShortDate(item.bestOption.departureDate)} — ${formatShortDate(item.bestOption.returnDate)} · ${destination.placeCode}`
                          : destination.airportName
                            ? `飞 ${destination.airportName}`
                            : `飞 ${destination.placeCode}`}
                      </small>
                    </span>
                    <span>
                      <strong>{seasonMonthLabel(item.seasonProfile)}</strong>
                      <small>
                        {inSeason ? "眼下正当时" : "等待好季节"}
                        {destination.preferredDays.length > 0
                          ? ` · 建议 ${destination.preferredDays.join("—")} 天`
                          : ""}
                      </small>
                    </span>
                  </span>

                  {/* Step-by-step Arrival Route for Specific Scenic Spots (e.g. Namtso, Lugu Lake) */}
                  {destination.airportNote &&
                    /[→①]/.test(destination.airportNote) && (
                      <span className="ticket-card__arrival">
                        <strong>抵达规划</strong>
                        <span>{destination.airportNote}</span>
                      </span>
                    )}

                  {/* Value Gateway Airport Recommendations for Large Countries / Regions */}
                  {airportProfile && mergedAirports.length > 1 && (
                    <span className="ticket-card__airports">
                      <span className="ticket-card__airports-label">
                        推荐优惠机场
                      </span>
                      <span className="ticket-card__airports-list">
                        {mergedAirports.slice(0, 3).map((airport, idx) => {
                          const isCheapest =
                            lowestLiveAirport &&
                            lowestLiveAirport.code === airport.code &&
                            mergedAirports.filter((a) => a.livePriceCny != null)
                              .length > 1;
                          return (
                            <span
                              key={airport.code}
                              className={`ticket-card__airport-chip ${
                                isCheapest || (idx === 0 && airport.recommendedValue)
                                  ? "is-value"
                                  : ""
                              }`}
                            >
                              {airport.city} {airport.code}
                              {airport.livePriceCny != null
                                ? ` ¥${airport.livePriceCny.toLocaleString("zh-CN")}`
                                : ` · ${airport.tag}`}
                            </span>
                          );
                        })}
                      </span>
                    </span>
                  )}

                  {connections.length > 0 && (
                    <span className="recommendation-card__transit">
                      可顺路去：
                      {connections
                        .slice(0, 2)
                        .map(
                          (conn) =>
                            `${conn.target.name}（${formatTransitBadge(conn.mode, conn.duration)}）`,
                        )
                        .join(" · ")}
                    </span>
                  )}

                  <span className="recommendation-card__footer">
                    <span className="ticket-card__status-group">
                      <span className="ticket-card__barcode" aria-hidden="true" />
                      <span
                        className={`status-mark status-mark--${
                          isSweetSpot ? "positive" : copy.tone
                        }`}
                      >
                        {isSweetSpot && item.state === "price-unknown"
                          ? "当季好价 · 推荐"
                          : copy.label}
                      </span>
                    </span>
                    <span className="ticket-card__stub-note">
                      {priceDetail(item.priceProfile, isSweetSpot)} · 未检票
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {archived.length > 0 && (
        <section className="rail-archived" aria-label="已走过的撕角纪念票根">
          <div className="rail-archived__header" data-reveal="">
            <p className="rail-archived__heading">
              已走过 · 撕角纪念票根（{archived.length}）
            </p>
            <span className="rail-archived__hint">
              右上角已检票撕角 · 点击可打开档案或切换「再去一次」恢复完整票根
            </span>
          </div>
          <div className="rail-archived__list">
            {archived.map(({ destination }, index) => {
              const secondaryEn = secondaryEnglishName(destination);
              const visual = getDestinationVisual(destination);
              const originCode = destination.originAirports[0] || "HGH";
              return (
                <button
                  key={destination.id}
                  type="button"
                  data-reveal=""
                  style={
                    {
                      "--reveal-delay": `${(index % 4) * 45}ms`,
                    } as CSSProperties
                  }
                  className={`visited-ticket${selectedId === destination.id ? " is-selected" : ""}`}
                  onClick={() => onSelect(destination.id)}
                >
                  <span className="visited-ticket__surface">
                    <span
                      className="visited-ticket__thumb"
                      style={{ backgroundImage: visual.fallbackGradient }}
                    >
                      {visual.photoUrl && (
                        <img
                          src={visual.photoUrl}
                          alt={destination.name}
                          loading="lazy"
                        />
                      )}
                    </span>
                    <span className="visited-ticket__perf" aria-hidden="true" />
                    <span className="visited-ticket__info">
                      <span className="visited-ticket__route">
                        {originCode} → {destination.placeCode}
                      </span>
                      <strong className="visited-ticket__name">
                        {destination.name}
                      </strong>
                      {secondaryEn && (
                        <small className="visited-ticket__en">
                          {secondaryEn}
                        </small>
                      )}
                    </span>
                    <span className="visited-ticket__stamp" aria-label="已走过">
                      已检票
                    </span>
                    {/* Visual torn-corner paper edge accent */}
                    <svg
                      className="visited-ticket__tear-edge"
                      viewBox="0 0 36 36"
                      aria-hidden="true"
                    >
                      <polyline
                        points="0,0 5,6 2,11 9,16 7,22 15,25 14,31 23,32 28,36 36,36"
                        fill="none"
                        stroke="rgba(148, 69, 41, 0.34)"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <footer className="rail-footer">
        {!meta.serpApiConfigured ? (
          <div className="api-notice">
            <span className="api-notice__dot" />
            <span>
              <strong>机票价格尚未开启</strong>
              配置 SerpApi 密钥后才会出现真实价格。
            </span>
          </div>
        ) : (
          <div className="quota-line">
            <span>
              本月查询 {meta.quota.usedThisMonth} / {meta.quota.monthlyLimit}
            </span>
            <button
              className="refresh-all"
              type="button"
              disabled={isRefreshingAll || monitored.length === 0}
              onClick={onRefreshAll}
            >
              <RefreshIcon />
              {isRefreshingAll ? "轮换中" : "轮换刷新"}
            </button>
          </div>
        )}
        <p className="rail-rule">
          排序逻辑：优先把「日期正当时 + 价格有性价比」的目的地排在最前面；大国/大区域会自动推荐多座优惠入境机场供比价。
        </p>
      </footer>
    </aside>
  );
}
