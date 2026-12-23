import { useEffect, useMemo, useState } from "react";
import type {
  ChecklistItem,
  Destination,
  DestinationDraft,
  DestinationStatus,
  FlightSnapshot,
  GuideLink,
  ItineraryDay,
  NearestAirportResult,
  PlaceResult,
  TransitConnection,
  TravelGuide,
} from "../types";
import {
  getRecommendedAirports,
  mergeAirportComparisons,
} from "../lib/airports";
import { evaluatePrice, type PriceEvaluation } from "../lib/budget";
import { formatTransitBadge, resolveConnectionsFor } from "../lib/connections";
import { formatDateTime, formatShortDate } from "../lib/date";
import { isFlightMonitored, secondaryEnglishName } from "../lib/destination";
import {
  inferSeason,
  seasonExperience,
  seasonMonthLabel,
} from "../lib/season";
import {
  CheckIcon,
  CloseIcon,
  PlaneIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
} from "./AtlasIcons";

interface DestinationDrawerProps {
  mode: "add" | "edit";
  isClosing?: boolean;
  destination: Destination | null;
  allDestinations: Destination[];
  flight: FlightSnapshot | undefined;
  isSaving: boolean;
  isRefreshing: boolean;
  isComparingAirports?: boolean;
  onClose: () => void;
  onSave: (draft: DestinationDraft, guide: TravelGuide) => Promise<void>;
  onDelete: (() => Promise<void>) | null;
  onRefresh: (() => Promise<void>) | null;
  onCompareAirports?: (() => Promise<void>) | null;
}

const ORIGIN_PRESETS = [
  { code: "HGH", label: "杭州" },
  { code: "PVG", label: "上海浦东" },
  { code: "SHA", label: "上海虹桥" },
  { code: "PEK", label: "北京首都" },
  { code: "PKX", label: "北京大兴" },
  { code: "CAN", label: "广州" },
  { code: "SZX", label: "深圳" },
  { code: "TFU", label: "成都" },
];

const TRANSIT_MODES = [
  "大巴",
  "动车",
  "高铁",
  "火车",
  "自驾",
  "渡轮",
  "短途航班",
];

const emptyGuide: TravelGuide = {
  markdown: "",
  links: [],
  checklist: [],
  itinerary: [],
};

const emptyDraft: DestinationDraft = {
  name: "",
  englishName: "",
  countryCode: "",
  placeCode: "",
  airportName: "",
  airportNote: "",
  coordinates: { lat: 0, lng: 0 },
  originAirports: ["HGH"],
  budgetCny: null,
  preferredDays: [5],
  recommendedMonths: [],
  seasonNote: "",
  status: "wishlist",
  revisit: false,
  connections: [],
};

function draftFromDestination(destination: Destination | null): DestinationDraft {
  if (!destination) return structuredClone(emptyDraft);
  return {
    name: destination.name,
    englishName: destination.englishName,
    countryCode: destination.countryCode,
    placeCode: destination.placeCode,
    airportName: destination.airportName || "",
    airportNote: destination.airportNote || "",
    coordinates: { ...destination.coordinates },
    originAirports: [...destination.originAirports],
    budgetCny: destination.budgetCny,
    preferredDays: [...destination.preferredDays],
    recommendedMonths: [...destination.recommendedMonths],
    seasonNote: destination.seasonNote,
    status: destination.status,
    revisit: Boolean(destination.revisit),
    connections: Array.isArray(destination.connections)
      ? destination.connections.map((item) => ({ ...item }))
      : [],
  };
}

function guideFromDestination(destination: Destination | null): TravelGuide {
  return destination
    ? structuredClone(destination.guide)
    : structuredClone(emptyGuide);
}

function automaticPriceLabel(price: PriceEvaluation): string {
  if (price.currentPriceCny) {
    return `¥${price.currentPriceCny.toLocaleString("zh-CN")}`;
  }
  return "价格待刷新";
}

function automaticPriceDetail(price: PriceEvaluation): string {
  if (price.state === "deal") {
    return price.savingCny
      ? `低于常价 ${price.savingPercent}% · 约省 ¥${price.savingCny.toLocaleString("zh-CN")}`
      : "低于同期历史均价";
  }
  if (price.state === "regular") {
    return "接近同期历史均价";
  }
  if (price.state === "price-unknown") {
    return price.sampleCount > 0
      ? `近 90 天已有 ${price.sampleCount} 个样本`
      : "继续刷新机票后会形成常价基准";
  }
  return `近 90 天 ${price.sampleCount} 个样本`;
}

function parseAirportList(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[,，\s]+/)
        .map((item) => item.trim().toUpperCase())
        .filter((item) => /^[A-Z]{3}$/.test(item)),
    ),
  ];
}

export function DestinationDrawer({
  mode,
  isClosing = false,
  destination,
  allDestinations,
  flight,
  isSaving,
  isRefreshing,
  isComparingAirports = false,
  onClose,
  onSave,
  onDelete,
  onRefresh,
  onCompareAirports = null,
}: DestinationDrawerProps) {
  const [draft, setDraft] = useState<DestinationDraft>(() =>
    draftFromDestination(destination),
  );
  const [guide, setGuide] = useState<TravelGuide>(() =>
    guideFromDestination(destination),
  );
  const [airportText, setAirportText] = useState(
    destination?.originAirports.join(", ") || "HGH",
  );
  const [placeQuery, setPlaceQuery] = useState(
    destination ? destination.name : "",
  );
  const [placeResults, setPlaceResults] = useState<PlaceResult[]>([]);
  const [placeStatus, setPlaceStatus] = useState<"idle" | "loading" | "error">(
    "idle",
  );
  const [searchError, setSearchError] = useState("");
  const [matchingAirport, setMatchingAirport] = useState(false);
  const [activeTab, setActiveTab] = useState<"base" | "guide">("base");
  const [checklistText, setChecklistText] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [connTargetId, setConnTargetId] = useState("");
  const [connMode, setConnMode] = useState("大巴");
  const [connDuration, setConnDuration] = useState("");
  const [connNote, setConnNote] = useState("");
  const [formError, setFormError] = useState("");

  const seasonProfile = useMemo(() => inferSeason(draft), [draft]);
  const flightOption = flight?.options[0] ?? null;
  const priceEvaluation = useMemo(
    () => evaluatePrice(flight, flightOption?.departureDate ?? null),
    [flight, flightOption?.departureDate],
  );
  const monitored = isFlightMonitored(draft);
  const selectedOriginCodes = useMemo(
    () => parseAirportList(airportText),
    [airportText],
  );

  const otherDestinations = useMemo(
    () =>
      allDestinations.filter((item) => item.id !== (destination?.id ?? "__new__")),
    [allDestinations, destination?.id],
  );

  const previewConnections = useMemo(() => {
    if (
      !Number.isFinite(draft.coordinates.lat) ||
      !Number.isFinite(draft.coordinates.lng) ||
      (draft.coordinates.lat === 0 && draft.coordinates.lng === 0)
    ) {
      return [];
    }
    const pseudoDestination: Destination = {
      id: destination?.id || "__draft__",
      name: draft.name || "当前目的地",
      englishName: draft.englishName,
      countryCode: draft.countryCode,
      placeCode: draft.placeCode,
      airportName: draft.airportName,
      airportNote: draft.airportNote,
      coordinates: draft.coordinates,
      originAirports: draft.originAirports,
      budgetCny: draft.budgetCny,
      preferredDays: draft.preferredDays,
      recommendedMonths: draft.recommendedMonths,
      seasonNote: draft.seasonNote,
      status: draft.status,
      revisit: draft.revisit,
      connections: draft.connections,
      guide,
      createdAt: "",
      updatedAt: "",
    };
    return resolveConnectionsFor(pseudoDestination, [
      ...otherDestinations,
      pseudoDestination,
    ]);
  }, [destination?.id, draft, guide, otherDestinations]);

  const guideSignals = useMemo(
    () =>
      [
        guide.markdown.trim().length > 0,
        guide.links.length > 0,
        guide.checklist.length > 0,
        guide.itinerary.length > 0,
      ].filter(Boolean).length,
    [guide],
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    const trimmed = placeQuery.trim();
    if (!trimmed) {
      setPlaceResults([]);
      setSearchError("");
      return;
    }
    if (destination && trimmed === destination.name) {
      setPlaceResults([]);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setPlaceStatus("loading");
      setSearchError("");
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("地点搜索暂时不可用");
        const results = (await response.json()) as PlaceResult[];
        setPlaceResults(results);
        setPlaceStatus("idle");
        if (results.length === 0 && trimmed.length >= 2) {
          setSearchError(
            "没有搜到对应地点，可在下方填写经纬度并点击「自动匹配最近机场」。",
          );
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setPlaceStatus("error");
        setSearchError(
          "地点搜索暂时不可用，可在下方手动填写，保存时会自动匹配最近机场。",
        );
      }
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [destination, placeQuery]);

  const choosePlace = (place: PlaceResult) => {
    setDraft((current) => ({
      ...current,
      name: place.name || place.englishName,
      englishName: place.englishName || "",
      countryCode: place.countryCode,
      placeCode: place.code,
      airportName: place.airportName || "",
      airportNote: place.airportNote || "",
      coordinates: { ...place.coordinates },
    }));
    setPlaceQuery(place.name || place.englishName);
    setPlaceResults([]);
    setSearchError("");
    setFormError("");
  };

  const matchNearestAirportByCoords = async () => {
    if (
      !Number.isFinite(draft.coordinates.lat) ||
      !Number.isFinite(draft.coordinates.lng) ||
      (draft.coordinates.lat === 0 && draft.coordinates.lng === 0)
    ) {
      setFormError("请先填写有效的经纬度，再匹配最近机场。");
      return;
    }
    setMatchingAirport(true);
    setFormError("");
    try {
      const response = await fetch(
        `/api/nearest-airport?lat=${encodeURIComponent(draft.coordinates.lat)}&lng=${encodeURIComponent(draft.coordinates.lng)}&name=${encodeURIComponent(draft.name || "")}`,
      );
      if (!response.ok) throw new Error("暂未匹配到附近机场");
      const airport = (await response.json()) as NearestAirportResult;
      setDraft((current) => ({
        ...current,
        placeCode: airport.code,
        countryCode: current.countryCode || airport.countryCode,
        airportName: airport.zhName,
        airportNote:
          airport.arrivalPlan ||
          `① 先飞 ${airport.zhName}（${airport.code}） → ② 落地接驳前往（直线约 ${airport.distanceKm} km）`,
      }));
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "匹配最近机场失败");
    } finally {
      setMatchingAirport(false);
    }
  };

  const toggleOriginPreset = (code: string) => {
    const existing = parseAirportList(airportText);
    const next = existing.includes(code)
      ? existing.filter((item) => item !== code)
      : [...existing, code];
    setAirportText((next.length > 0 ? next : [code]).join(", "));
  };

  const upsertConnection = () => {
    if (!connTargetId) return;
    const nextItem: TransitConnection = {
      targetId: connTargetId,
      mode: connMode.trim() || "大巴",
      duration: connDuration.trim(),
      note: connNote.trim(),
    };
    setDraft((current) => ({
      ...current,
      connections: [
        ...current.connections.filter((item) => item.targetId !== connTargetId),
        nextItem,
      ],
    }));
    setConnTargetId("");
    setConnMode("大巴");
    setConnDuration("");
    setConnNote("");
  };

  const removeCustomConnection = (targetId: string) => {
    setDraft((current) => ({
      ...current,
      connections: current.connections.filter(
        (item) => item.targetId !== targetId,
      ),
    }));
  };

  const addChecklist = () => {
    if (!checklistText.trim()) return;
    const item: ChecklistItem = {
      id: crypto.randomUUID(),
      text: checklistText.trim(),
      done: false,
    };
    setGuide((current) => ({
      ...current,
      checklist: [...current.checklist, item],
    }));
    setChecklistText("");
  };

  const addLink = () => {
    if (!linkUrl.trim()) return;
    const link: GuideLink = {
      id: crypto.randomUUID(),
      title: linkTitle.trim() || linkUrl.trim(),
      url: linkUrl.trim(),
    };
    setGuide((current) => ({ ...current, links: [...current.links, link] }));
    setLinkTitle("");
    setLinkUrl("");
  };

  const addItineraryDay = () => {
    const nextDay =
      guide.itinerary.reduce((highest, item) => Math.max(highest, item.day), 0) +
      1;
    const item: ItineraryDay = {
      id: crypto.randomUUID(),
      day: nextDay,
      title: "",
      note: "",
    };
    setGuide((current) => ({
      ...current,
      itinerary: [...current.itinerary, item],
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!draft.name.trim()) {
      setFormError("先写下目的地的中文名字。");
      setActiveTab("base");
      return;
    }
    if (
      !Number.isFinite(draft.coordinates.lat) ||
      !Number.isFinite(draft.coordinates.lng) ||
      (draft.coordinates.lat === 0 && draft.coordinates.lng === 0)
    ) {
      setFormError("请先通过上方中文搜索选中城市或景点，自动获取坐标与最近机场。");
      setActiveTab("base");
      return;
    }
    try {
      await onSave(
        {
          ...draft,
          placeCode: draft.placeCode.trim().toUpperCase(),
          revisit: draft.status === "visited" ? draft.revisit : false,
          originAirports: parseAirportList(airportText),
        },
        guide,
      );
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "保存失败");
    }
  };

  const drawerSecondary = destination ? secondaryEnglishName(destination) : "";

  return (
    <div className={`drawer-layer${isClosing ? " is-closing" : ""}`} role="presentation">
      <button
        className="drawer-scrim"
        type="button"
        aria-label="关闭目的地抽屉"
        onClick={onClose}
      />
      <aside
        className="destination-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <header className="drawer-header">
          <div>
            <p>{mode === "add" ? "NEW DESTINATION" : "DESTINATION FILE"}</p>
            <h2 id="drawer-title">
              {mode === "add" ? "收下一处远方" : destination?.name}
              {drawerSecondary && (
                <small className="drawer-title__en">{drawerSecondary}</small>
              )}
            </h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            <CloseIcon />
            <span className="sr-only">关闭</span>
          </button>
        </header>

        {mode === "edit" && (
          <nav className={`drawer-tabs is-tab-${activeTab}`} aria-label="目的地资料">
            <button
              className={activeTab === "base" ? "is-active" : ""}
              type="button"
              onClick={() => setActiveTab("base")}
            >
              地点与窗口
            </button>
            <button
              className={activeTab === "guide" ? "is-active" : ""}
              type="button"
              onClick={() => setActiveTab("guide")}
            >
              攻略本
              <span>{guideSignals}/4</span>
            </button>
          </nav>
        )}

        <form className="drawer-form" onSubmit={handleSubmit}>
          {activeTab === "base" ? (
            <div className="drawer-panel">
              <section className="form-section">
                <div className="form-section__heading">
                  <span>01</span>
                  <div>
                    <h3>想去哪里</h3>
                    <p>
                      直接输入中文城市或景点名（如 泸沽湖、京都、稻城亚丁、圣托里尼），会自动帮你匹配最近的降落机场。
                    </p>
                  </div>
                </div>
                <label className="field">
                  <span>搜索中文地名、城市或景点</span>
                  <span className="search-field">
                    <input
                      value={placeQuery}
                      placeholder="例如 泸沽湖、京都、赛里木湖、冰岛"
                      autoComplete="off"
                      onChange={(event) => setPlaceQuery(event.target.value)}
                    />
                    {placeStatus === "loading" && <i>搜索中</i>}
                  </span>
                </label>
                {placeResults.length > 0 && (
                  <div className="place-results">
                    {placeResults.map((place) => {
                      const subEn = secondaryEnglishName(place);
                      return (
                        <button
                          key={`${place.type}-${place.name}-${place.code}`}
                          type="button"
                          onClick={() => choosePlace(place)}
                        >
                          <span>
                            <strong>
                              {place.name}
                              {subEn ? <em>{subEn}</em> : null}
                            </strong>
                            <small>
                              {place.countryName || place.countryCode}
                              {place.airportName
                                ? ` · 最近机场：${place.airportName}`
                                : ""}
                              {place.airportNote ? `（${place.airportNote}）` : ""}
                            </small>
                          </span>
                          <b>{place.code}</b>
                        </button>
                      );
                    })}
                  </div>
                )}
                {searchError && <p className="field-hint">{searchError}</p>}

                {draft.placeCode && (
                  <div className="airport-match-banner">
                    <div>
                      <span>自动匹配降落机场</span>
                      <strong>
                        {draft.airportName || draft.placeCode}
                        <b>{draft.placeCode}</b>
                      </strong>
                      {draft.airportNote && <small>{draft.airportNote}</small>}
                    </div>
                  </div>
                )}

                <div className="field-grid">
                  <label className="field">
                    <span>中文名（主显示）</span>
                    <input
                      value={draft.name}
                      placeholder="例如 泸沽湖"
                      onChange={(event) =>
                        setDraft({ ...draft, name: event.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>英文名（辅助，选填）</span>
                    <input
                      value={draft.englishName}
                      placeholder="Lugu Lake"
                      onChange={(event) =>
                        setDraft({ ...draft, englishName: event.target.value })
                      }
                    />
                  </label>
                </div>

                <details className="manual-place">
                  <summary>高级选项：手动调整机场代码或经纬度</summary>
                  <div className="field-grid field-grid--three">
                    <label className="field">
                      <span>降落机场代码（可留空自动算）</span>
                      <input
                        value={draft.placeCode}
                        maxLength={3}
                        placeholder="自动匹配"
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            placeCode: event.target.value.toUpperCase(),
                            airportName: "",
                            airportNote: "",
                          })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>纬度</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={draft.coordinates.lat || ""}
                        placeholder="27.7167"
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            coordinates: {
                              ...draft.coordinates,
                              lat: Number(event.target.value),
                            },
                          })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>经度</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={draft.coordinates.lng || ""}
                        placeholder="100.7833"
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            coordinates: {
                              ...draft.coordinates,
                              lng: Number(event.target.value),
                            },
                          })
                        }
                      />
                    </label>
                  </div>
                  <button
                    className="text-button manual-match-btn"
                    type="button"
                    disabled={matchingAirport}
                    onClick={() => void matchNearestAirportByCoords()}
                  >
                    <PlaneIcon />
                    {matchingAirport ? "正在匹配最近机场..." : "根据坐标自动匹配最近机场"}
                  </button>
                </details>
              </section>

              <section className="form-section">
                <div className="form-section__heading">
                  <span>02</span>
                  <div>
                    <h3>从哪儿出发，留几天</h3>
                    <p>点选常用出发城市即可，机票监测会使用第一个出发机场。</p>
                  </div>
                </div>
                <label className="field">
                  <span>出发机场</span>
                  <div className="origin-presets">
                    {ORIGIN_PRESETS.map((preset) => (
                      <button
                        key={preset.code}
                        type="button"
                        className={
                          selectedOriginCodes.includes(preset.code)
                            ? "is-active"
                            : ""
                        }
                        onClick={() => toggleOriginPreset(preset.code)}
                      >
                        {preset.label} <em>{preset.code}</em>
                      </button>
                    ))}
                  </div>
                  <input
                    value={airportText}
                    placeholder="HGH, PVG"
                    onChange={(event) => setAirportText(event.target.value)}
                  />
                  <small>多个机场用逗号分隔，例如 HGH, PVG</small>
                </label>
                <label className="field">
                  <span>理想旅行天数</span>
                  <span className="day-choices">
                    {[3, 4, 5, 7, 10, 14].map((days) => (
                      <button
                        className={
                          draft.preferredDays.includes(days) ? "is-active" : ""
                        }
                        key={days}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            preferredDays: draft.preferredDays.includes(days)
                              ? draft.preferredDays.filter(
                                  (item) => item !== days,
                                )
                              : [...draft.preferredDays, days].sort(
                                  (a, b) => a - b,
                                ),
                          })
                        }
                      >
                        {days} 天
                      </button>
                    ))}
                  </span>
                </label>
              </section>

              <section className="form-section">
                <div className="form-section__heading">
                  <span>03</span>
                  <div>
                    <h3>状态与机票监测</h3>
                    <p>去过的地方可以自由决定是否「再去一次」并继续追踪机票。</p>
                  </div>
                </div>
                <div className="season-summary">
                  <span>推荐季节 · AUTO SEASON</span>
                  <strong>{seasonMonthLabel(seasonProfile)}</strong>
                  <p>{seasonExperience(seasonProfile)}</p>
                </div>
                <label className="field">
                  <span>当前状态</span>
                  <span className="status-choices">
                    {(
                      [
                        ["wishlist", "想去"],
                        ["planned", "已安排"],
                        ["visited", "已走过"],
                      ] as [DestinationStatus, string][]
                    ).map(([status, label]) => (
                      <button
                        className={draft.status === status ? "is-active" : ""}
                        key={status}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            status,
                            revisit: status === "visited" ? draft.revisit : false,
                          })
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </span>
                </label>

                {draft.status === "visited" ? (
                  <div className="revisit-panel">
                    <span className="revisit-panel__label">
                      还想再去一次吗？
                    </span>
                    <div className="revisit-choices">
                      <button
                        type="button"
                        className={draft.revisit ? "is-active" : ""}
                        onClick={() => setDraft({ ...draft, revisit: true })}
                      >
                        <strong>再去一次</strong>
                        <small>继续列入机票监测与推荐</small>
                      </button>
                      <button
                        type="button"
                        className={!draft.revisit ? "is-active" : ""}
                        onClick={() => setDraft({ ...draft, revisit: false })}
                      >
                        <strong>暂不再去</strong>
                        <small>停止机票监测，仅保留足迹</small>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="field-hint">
                    当前处于机票监测列表中，会自动参与季节与低价窗口排序。
                  </p>
                )}
              </section>

              {otherDestinations.length > 0 && (
                <section className="form-section">
                  <div className="form-section__heading">
                    <span>04</span>
                    <div>
                      <h3>顺路联游与城际交通</h3>
                      <p>
                        距离合适、可以一趟一起玩的城市会自动标注交通方式，你也可以手动补充（如 丽江 → 泸沽湖 · 大巴）。
                      </p>
                    </div>
                  </div>

                  {previewConnections.length > 0 ? (
                    <div className="connection-list">
                      {previewConnections.map((conn) => (
                        <div className="connection-item" key={conn.targetId}>
                          <div>
                            <strong>
                              {draft.name || "此处"} → {conn.target.name}
                              <em>{formatTransitBadge(conn.mode, conn.duration)}</em>
                            </strong>
                            <small>
                              {conn.note || `直线距离约 ${conn.distanceKm} km`}
                              {conn.isCustom ? " · 自定义标注" : " · 自动识别"}
                            </small>
                          </div>
                          {conn.isCustom && (
                            <button
                              className="mini-icon"
                              type="button"
                              onClick={() =>
                                removeCustomConnection(conn.targetId)
                              }
                            >
                              <CloseIcon />
                              <span className="sr-only">移除自定义联游标注</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="field-hint">
                      附近暂无自动匹配的可联游城市，你也可以在下方手动串联。
                    </p>
                  )}

                  <div className="connection-editor">
                    <div className="field-grid">
                      <label className="field">
                        <span>串联哪座已钉城市</span>
                        <select
                          value={connTargetId}
                          onChange={(event) =>
                            setConnTargetId(event.target.value)
                          }
                        >
                          <option value="">选择顺路城市</option>
                          {otherDestinations.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                              {secondaryEnglishName(item)
                                ? ` (${secondaryEnglishName(item)})`
                                : ""}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>交通方式</span>
                        <input
                          value={connMode}
                          list="transit-mode-options"
                          placeholder="如 大巴、动车、自驾"
                          onChange={(event) => setConnMode(event.target.value)}
                        />
                        <datalist id="transit-mode-options">
                          {TRANSIT_MODES.map((m) => (
                            <option key={m} value={m} />
                          ))}
                        </datalist>
                      </label>
                    </div>
                    <div className="field-grid">
                      <label className="field">
                        <span>参考耗时（选填）</span>
                        <input
                          value={connDuration}
                          placeholder="例如 约 4 小时"
                          onChange={(event) =>
                            setConnDuration(event.target.value)
                          }
                        />
                      </label>
                      <label className="field">
                        <span>换乘备注（选填）</span>
                        <input
                          value={connNote}
                          placeholder="例如 客运站直达大巴或拼车"
                          onChange={(event) => setConnNote(event.target.value)}
                        />
                      </label>
                    </div>
                    <button
                      className="text-button"
                      type="button"
                      disabled={!connTargetId}
                      onClick={upsertConnection}
                    >
                      <PlusIcon />
                      保存这条城际交通标注
                    </button>
                  </div>
                </section>
              )}

              {mode === "edit" && (
                <section className="flight-card">
                  <div>
                    <span className="flight-card__icon">
                      <PlaneIcon />
                    </span>
                    <div>
                      <p>机票价格监测</p>
                      <strong>
                        {!monitored
                          ? "已停止机票监测"
                          : flight?.state === "unconfigured"
                            ? "机票接口未启用"
                            : automaticPriceLabel(priceEvaluation)}
                      </strong>
                    </div>
                  </div>
                  {!monitored ? (
                    <p>
                      你已将此地标记为「已走过 · 暂不再去」，不会再占用机票刷新额度。若以后想再去，在上方选择「再去一次」即可恢复监测。
                    </p>
                  ) : (
                    <>
                      <p>
                        {flight?.fetchedAt
                          ? `${formatDateTime(flight.fetchedAt)} 查询 · ${flight.tripLengthDays} 天`
                          : "还没有成功查询过"}
                        {flight?.state !== "unconfigured"
                          ? ` · ${automaticPriceDetail(priceEvaluation)}`
                          : ""}
                      </p>
                      {flightOption && (
                        <small>
                          当前缓存最早窗口：
                          {formatShortDate(flightOption.departureDate)} —{" "}
                          {formatShortDate(flightOption.returnDate)}
                        </small>
                      )}
                      {flight?.error && <em>{flight.error}</em>}
                      <div className="flight-card__actions">
                        {onRefresh && (
                          <button
                            className="text-button"
                            type="button"
                            disabled={isRefreshing}
                            onClick={() => void onRefresh()}
                          >
                            <RefreshIcon />
                            {isRefreshing ? "正在查询" : "刷新这个地点"}
                          </button>
                        )}
                        {destination &&
                          getRecommendedAirports(destination) &&
                          onCompareAirports && (
                            <button
                              className="text-button"
                              type="button"
                              disabled={isComparingAirports}
                              onClick={() => void onCompareAirports()}
                            >
                              <PlaneIcon />
                              {isComparingAirports
                                ? "多机场比价中..."
                                : "实时比价多座优惠机场"}
                            </button>
                          )}
                      </div>
                      {destination && (() => {
                        const airportProfile = getRecommendedAirports(destination);
                        if (!airportProfile) return null;
                        const merged = mergeAirportComparisons(destination, flight);
                        return (
                          <div className="airport-compare-box">
                            <p className="airport-compare-box__title">
                              {airportProfile.label}
                            </p>
                            <div className="airport-compare-box__list">
                              {merged.map((hub) => {
                                const isCurrent =
                                  draft.placeCode.toUpperCase() ===
                                  hub.code.toUpperCase();
                                return (
                                  <div
                                    key={hub.code}
                                    className={`airport-compare-row${isCurrent ? " is-current" : ""}`}
                                  >
                                    <div>
                                      <strong>
                                        {hub.city} ({hub.code})
                                        <em>{hub.tag}</em>
                                      </strong>
                                      <small>{hub.note}</small>
                                    </div>
                                    <div className="airport-compare-row__right">
                                      <span className="airport-compare-row__price">
                                        {hub.livePriceCny != null
                                          ? `¥${hub.livePriceCny.toLocaleString("zh-CN")}`
                                          : "待比价"}
                                      </span>
                                      {isCurrent ? (
                                        <span className="airport-compare-row__badge">
                                          当前监测
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          className="airport-compare-row__switch"
                                          onClick={() =>
                                            setDraft({
                                              ...draft,
                                              placeCode: hub.code,
                                              airportName: hub.airportName,
                                              airportNote: `${hub.tag} · ${hub.note}`,
                                            })
                                          }
                                        >
                                          切此机场
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </section>
              )}
            </div>
          ) : (
            <div className="drawer-panel guide-panel">
              <section className="form-section">
                <div className="form-section__heading">
                  <span>01</span>
                  <div>
                    <h3>攻略自由写</h3>
                    <p>支持 Markdown。路线、店名、注意事项都可以先记在这里。</p>
                  </div>
                </div>
                <label className="field">
                  <span>旅行笔记</span>
                  <textarea
                    className="guide-editor"
                    rows={10}
                    value={guide.markdown}
                    placeholder={
                      "## 想去的地方\n\n- 清晨去老城散步\n- 留半天给博物馆\n\n## 提醒\n\n..."
                    }
                    onChange={(event) =>
                      setGuide({ ...guide, markdown: event.target.value })
                    }
                  />
                </label>
              </section>

              <section className="form-section">
                <div className="form-section__heading">
                  <span>02</span>
                  <div>
                    <h3>参考链接</h3>
                    <p>把攻略、交通信息和官方页面收在一起。</p>
                  </div>
                </div>
                <div className="link-list">
                  {guide.links.map((link) => (
                    <div className="link-row" key={link.id}>
                      <a href={link.url} target="_blank" rel="noreferrer">
                        {link.title}
                      </a>
                      <button
                        className="mini-icon"
                        type="button"
                        onClick={() =>
                          setGuide({
                            ...guide,
                            links: guide.links.filter(
                              (item) => item.id !== link.id,
                            ),
                          })
                        }
                      >
                        <CloseIcon />
                        <span className="sr-only">删除链接</span>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="inline-form">
                  <input
                    value={linkTitle}
                    placeholder="链接标题"
                    onChange={(event) => setLinkTitle(event.target.value)}
                  />
                  <input
                    value={linkUrl}
                    placeholder="https://"
                    onChange={(event) => setLinkUrl(event.target.value)}
                  />
                  <button type="button" onClick={addLink}>
                    <PlusIcon />
                    添加
                  </button>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section__heading">
                  <span>03</span>
                  <div>
                    <h3>出发前清单</h3>
                    <p>把签证、装备和待确认事项逐项划掉。</p>
                  </div>
                </div>
                <div className="check-list">
                  {guide.checklist.map((item) => (
                    <label key={item.id}>
                      <button
                        className={item.done ? "is-done" : ""}
                        type="button"
                        onClick={() =>
                          setGuide({
                            ...guide,
                            checklist: guide.checklist.map((current) =>
                              current.id === item.id
                                ? { ...current, done: !current.done }
                                : current,
                            ),
                          })
                        }
                      >
                        {item.done && <CheckIcon />}
                      </button>
                      <span>{item.text}</span>
                      <button
                        className="mini-icon"
                        type="button"
                        onClick={() =>
                          setGuide({
                            ...guide,
                            checklist: guide.checklist.filter(
                              (current) => current.id !== item.id,
                            ),
                          })
                        }
                      >
                        <CloseIcon />
                        <span className="sr-only">删除清单项</span>
                      </button>
                    </label>
                  ))}
                </div>
                <div className="inline-form">
                  <input
                    value={checklistText}
                    placeholder="例如：确认签证办理时间"
                    onChange={(event) => setChecklistText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addChecklist();
                      }
                    }}
                  />
                  <button type="button" onClick={addChecklist}>
                    <PlusIcon />
                    添加
                  </button>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section__heading">
                  <span>04</span>
                  <div>
                    <h3>逐日行程</h3>
                    <p>不必一次写完，先留出每天的主题。</p>
                  </div>
                </div>
                <div className="itinerary-list">
                  {guide.itinerary.map((item, index) => (
                    <div className="itinerary-row" key={item.id}>
                      <label>
                        <span>DAY</span>
                        <input
                          type="number"
                          min="1"
                          value={item.day}
                          onChange={(event) =>
                            setGuide({
                              ...guide,
                              itinerary: guide.itinerary.map((current) =>
                                current.id === item.id
                                  ? {
                                      ...current,
                                      day: Number(event.target.value),
                                    }
                                  : current,
                              ),
                            })
                          }
                        />
                      </label>
                      <input
                        value={item.title}
                        placeholder={`第 ${index + 1} 天主题`}
                        onChange={(event) =>
                          setGuide({
                            ...guide,
                            itinerary: guide.itinerary.map((current) =>
                              current.id === item.id
                                ? { ...current, title: event.target.value }
                                : current,
                            ),
                          })
                        }
                      />
                      <input
                        value={item.note}
                        placeholder="地点或提醒"
                        onChange={(event) =>
                          setGuide({
                            ...guide,
                            itinerary: guide.itinerary.map((current) =>
                              current.id === item.id
                                ? { ...current, note: event.target.value }
                                : current,
                            ),
                          })
                        }
                      />
                      <button
                        className="mini-icon"
                        type="button"
                        onClick={() =>
                          setGuide({
                            ...guide,
                            itinerary: guide.itinerary.filter(
                              (current) => current.id !== item.id,
                            ),
                          })
                        }
                      >
                        <CloseIcon />
                        <span className="sr-only">删除这一天</span>
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="text-button"
                  type="button"
                  onClick={addItineraryDay}
                >
                  <PlusIcon />
                  增加一天
                </button>
              </section>
            </div>
          )}

          {formError && <p className="form-error">{formError}</p>}

          <footer className="drawer-footer">
            <div>
              {mode === "edit" && onDelete && (
                <button
                  className="danger-button"
                  type="button"
                  onClick={async () => {
                    if (
                      window.confirm(
                        "确定从地图移除这个目的地吗？它的笔记和价格缓存也会一起删除。",
                      )
                    ) {
                      try {
                        await onDelete();
                      } catch (error) {
                        setFormError(
                          error instanceof Error ? error.message : "删除失败",
                        );
                      }
                    }
                  }}
                >
                  <TrashIcon />
                  移除
                </button>
              )}
            </div>
            <div className="drawer-footer__actions">
              <button className="button button--paper" type="button" onClick={onClose}>
                取消
              </button>
              <button className="button button--ink" type="submit" disabled={isSaving}>
                {isSaving ? "保存中" : mode === "add" ? "钉到地图上" : "保存资料"}
              </button>
            </div>
          </footer>
        </form>
      </aside>
    </div>
  );
}
