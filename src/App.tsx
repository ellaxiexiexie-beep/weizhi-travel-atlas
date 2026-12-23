import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ApiState,
  Destination,
  DestinationDraft,
  FlightSnapshot,
  TravelFilters,
  TravelGuide,
} from "./types";
import { getRecommendedAirports } from "./lib/airports";
import { addDays, toIsoDate } from "./lib/date";
import { isFlightMonitored } from "./lib/destination";
import { scoreDestination } from "./lib/scoring";
import { AtlasOpening, OPENING_EXIT_MS } from "./components/AtlasOpening";
import { DestinationDrawer } from "./components/DestinationDrawer";
import { PlusIcon } from "./components/AtlasIcons";
import { RecommendationRail } from "./components/RecommendationRail";
import { TravelMap } from "./components/TravelMap";

const initialNow = new Date();

const initialFilters: TravelFilters = {
  windowDays: 30,
  customStart: toIsoDate(addDays(initialNow, 1)),
  customEnd: toIsoDate(addDays(initialNow, 90)),
  maxTripDays: null,
  seasonOnly: false,
};

interface ApiError extends Error {
  status?: number;
}

type OpeningState = "opening" | "leaving" | "closed";

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
    [key: string]: unknown;
  };
  if (!response.ok) {
    const error = new Error(body.error || `请求失败（${response.status}）`) as ApiError;
    error.status = response.status;
    throw error;
  }
  return body as T;
}

export default function App() {
  const [state, setState] = useState<ApiState | null>(null);
  const [loadError, setLoadError] = useState("");
  const [openingState, setOpeningState] = useState<OpeningState>(() =>
    new URLSearchParams(window.location.search).get("skipOpening") === "1"
      ? "closed"
      : "opening",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<TravelFilters>(initialFilters);
  const [drawerMode, setDrawerMode] = useState<"add" | "edit" | null>(null);
  const [isDrawerClosing, setIsDrawerClosing] = useState(false);
  const [isHeaderLight, setIsHeaderLight] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshingIds, setRefreshingIds] = useState<Set<string>>(new Set());
  const [comparingIds, setComparingIds] = useState<Set<string>>(new Set());
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [toast, setToast] = useState("");
  const autoRefreshStarted = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3600);
  }, []);

  const leaveOpening = useCallback(() => {
    setOpeningState((current) => (current === "opening" ? "leaving" : current));
  }, []);

  useEffect(() => {
    if (openingState !== "leaving") return;
    const timeout = window.setTimeout(
      () => setOpeningState("closed"),
      OPENING_EXIT_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [openingState]);

  const openDrawer = useCallback((mode: "add" | "edit") => {
    setIsDrawerClosing(false);
    setDrawerMode(mode);
  }, []);

  const closeDrawer = useCallback(() => {
    if (!drawerMode) return;
    setIsDrawerClosing(true);
    window.setTimeout(() => {
      setDrawerMode(null);
      setIsDrawerClosing(false);
    }, 260);
  }, [drawerMode]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setIsHeaderLight(window.scrollY > Math.max(420, window.innerHeight * 0.68));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !drawerMode && selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerMode, selectedId]);

  const loadState = useCallback(async (quiet = false) => {
    try {
      const next = await apiRequest<ApiState>("/api/state");
      setState(next);
      setLoadError("");
      setSelectedId((current) => {
        if (current && next.destinations.some((item) => item.id === current)) {
          return current;
        }
        return null;
      });
    } catch {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}demo-state.json`);
        if (!res.ok) throw new Error("demo state unavailable");
        const demo = (await res.json()) as ApiState;
        setState(demo);
        setLoadError("");
        setSelectedId((current) => {
          if (current && demo.destinations.some((item) => item.id === current)) {
            return current;
          }
          return null;
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "无法连接到本地旅行服务";
        setLoadError(message);
        if (!quiet) showToast(message);
      }
    }
  }, [showToast]);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const recommendations = useMemo(() => {
    if (!state) return [];
    return state.destinations
      .map((destination) =>
        scoreDestination(
          destination,
          state.flights[destination.id],
          filters,
        ),
      )
      .filter(
        (item) =>
          !filters.seasonOnly ||
          item.seasonProfile.kind === "unknown" ||
          item.seasonFit === 1,
      )
      .sort((a, b) => {
        const aMonitored = isFlightMonitored(a.destination);
        const bMonitored = isFlightMonitored(b.destination);
        if (!aMonitored && bMonitored) return 1;
        if (!bMonitored && aMonitored) return -1;
        if (b.score !== a.score) return b.score - a.score;
        if (b.seasonFit !== a.seasonFit) return b.seasonFit - a.seasonFit;
        const aPrice = a.bestOption?.priceCny ?? Number.POSITIVE_INFINITY;
        const bPrice = b.bestOption?.priceCny ?? Number.POSITIVE_INFINITY;
        return aPrice - bPrice;
      });
  }, [filters, state]);

  const isOpeningVisible = openingState !== "closed";
  const openingOverlay = isOpeningVisible ? (
    <AtlasOpening
      isLeaving={openingState === "leaving"}
      onEnter={leaveOpening}
      onSkip={leaveOpening}
    />
  ) : null;

  const selectedDestination =
    state?.destinations.find((item) => item.id === selectedId) ?? null;
  const saveDestination = useCallback(
    async (draft: DestinationDraft, guide: TravelGuide) => {
      if (!state) return;
      setIsSaving(true);
      try {
        if (drawerMode === "add") {
          const created = await apiRequest<Destination>("/api/destinations", {
            method: "POST",
            body: JSON.stringify(draft),
          });
          setState((current) =>
            current
              ? {
                  ...current,
                  destinations: [...current.destinations, created],
                }
              : current,
          );
          setSelectedId(created.id);
          showToast(`${created.name} 已经钉到地图上。`);
        } else if (selectedDestination) {
          const updated = await apiRequest<Destination>(
            `/api/destinations/${selectedDestination.id}`,
            {
              method: "PATCH",
              body: JSON.stringify({ ...draft, guide }),
            },
          );
          setState((current) =>
            current
              ? {
                  ...current,
                  destinations: current.destinations.map((item) =>
                    item.id === updated.id ? updated : item,
                  ),
                }
              : current,
          );
          showToast(`${updated.name} 的资料已保存。`);
        }
        setDrawerMode(null);
        await loadState(true);
      } finally {
        setIsSaving(false);
      }
    },
    [drawerMode, loadState, selectedDestination, showToast, state],
  );

  const deleteDestination = useCallback(async () => {
    if (!selectedDestination) return;
    await apiRequest<{ ok: true }>(
      `/api/destinations/${selectedDestination.id}`,
      { method: "DELETE" },
    );
    setState((current) =>
      current
        ? {
            ...current,
            destinations: current.destinations.filter(
              (item) => item.id !== selectedDestination.id,
            ),
          }
        : current,
    );
    setSelectedId(null);
    setDrawerMode(null);
    showToast(`${selectedDestination.name} 已从地图移除。`);
    await loadState(true);
  }, [loadState, selectedDestination, showToast]);

  const refreshDestination = useCallback(
    async (destination: Destination) => {
      setRefreshingIds((current) => new Set(current).add(destination.id));
      try {
        const result = await apiRequest<{
          snapshot: FlightSnapshot;
          quota: ApiState["meta"]["quota"];
        }>("/api/flights/refresh", {
          method: "POST",
          body: JSON.stringify({
            destinationId: destination.id,
            tripLengthDays:
              destination.preferredDays[0] ||
              state?.flights[destination.id]?.tripLengthDays ||
              5,
          }),
        });
        setState((current) =>
          current
            ? {
                ...current,
                flights: {
                  ...current.flights,
                  [destination.id]: result.snapshot,
                },
                meta: { ...current.meta, quota: result.quota },
              }
            : current,
        );
        if (result.snapshot.state === "unconfigured") {
          showToast("还没有配置机票接口，季节与攻略仍可正常使用。");
        } else if (result.snapshot.state === "empty") {
          showToast("这次没有找到可用价格，已保留季节和攻略资料。");
        } else {
          showToast(`${destination.name} 的机票窗口已更新。`);
        }
      } catch (error) {
        await loadState(true);
        showToast(error instanceof Error ? error.message : "机票刷新失败");
      } finally {
        setRefreshingIds((current) => {
          const next = new Set(current);
          next.delete(destination.id);
          return next;
        });
      }
    },
    [loadState, showToast, state?.flights],
  );

  const compareAirports = useCallback(
    async (destination: Destination) => {
      const profile = getRecommendedAirports(destination);
      if (!profile) return;
      setComparingIds((current) => new Set(current).add(destination.id));
      try {
        const result = await apiRequest<{
          snapshot: FlightSnapshot;
          quota: ApiState["meta"]["quota"];
        }>("/api/flights/compare-airports", {
          method: "POST",
          body: JSON.stringify({
            destinationId: destination.id,
            airports: profile.airports.slice(0, 4).map((a) => ({
              code: a.code,
              city: a.city,
              airportName: a.airportName,
              note: a.tag,
            })),
            tripLengthDays:
              destination.preferredDays[0] ||
              state?.flights[destination.id]?.tripLengthDays ||
              7,
          }),
        });
        setState((current) =>
          current
            ? {
                ...current,
                flights: {
                  ...current.flights,
                  [destination.id]: result.snapshot,
                },
                meta: { ...current.meta, quota: result.quota },
              }
            : current,
        );
        showToast(`${destination.name} 的多机场优惠比价已更新。`);
      } catch (error) {
        showToast(error instanceof Error ? error.message : "多机场比价失败");
      } finally {
        setComparingIds((current) => {
          const next = new Set(current);
          next.delete(destination.id);
          return next;
        });
      }
    },
    [showToast, state?.flights],
  );

  const refreshAll = useCallback(
    async (automatic = false) => {
      if (!state) return;
      const monitored = state.destinations.filter((destination) =>
        isFlightMonitored(destination),
      );
      if (monitored.length === 0) {
        if (!automatic) {
          showToast("当前没有开启机票监测的目的地。");
        }
        return;
      }
      setIsRefreshingAll(true);
      try {
        const tripLengths = Object.fromEntries(
          monitored.map((destination) => [
            destination.id,
            destination.preferredDays[0] ||
              state.flights[destination.id]?.tripLengthDays ||
              5,
          ]),
        );
        await apiRequest<{
          results: unknown[];
          skipped: string[];
          meta: ApiState["meta"];
        }>("/api/flights/refresh-all", {
          method: "POST",
          body: JSON.stringify({
            destinationIds: monitored.map((destination) => destination.id),
            tripLengths,
            automatic,
          }),
        });
        await loadState(true);
        if (!automatic) {
          showToast("本轮机票窗口已按空闲额度轮换刷新。");
        }
      } catch (error) {
        if (!automatic) {
          showToast(error instanceof Error ? error.message : "轮换刷新失败");
        }
      } finally {
        setIsRefreshingAll(false);
      }
    },
    [loadState, showToast, state],
  );

  useEffect(() => {
    const hasMonitored = Boolean(
      state?.destinations.some((destination) => isFlightMonitored(destination)),
    );
    if (
      autoRefreshStarted.current ||
      !state?.meta.serpApiConfigured ||
      !hasMonitored
    ) {
      return;
    }
    const today = toIsoDate(new Date());
    const storageKey = `weizhi:auto-refresh:${today}`;
    if (window.localStorage.getItem(storageKey)) return;
    autoRefreshStarted.current = true;
    window.localStorage.setItem(storageKey, "1");
    void refreshAll(true);
  }, [refreshAll, state]);

  if (!state && loadError) {
    return (
      <>
        <main className="fatal-state">
          <p>LOCAL SERVICE / OFFLINE</p>
          <h1>地图服务还没有启动</h1>
          <p>
            {loadError}。请用 <code>npm run dev</code> 启动页面，再重新打开。
          </p>
          <button className="button button--ink" type="button" onClick={() => void loadState()}>
            再试一次
          </button>
        </main>
        {openingOverlay}
      </>
    );
  }

  if (!state) {
    return (
      <>
        <main className="loading-state" aria-live="polite">
          <span />
          正在展开地图
        </main>
        {openingOverlay}
      </>
    );
  }

  return (
    <div
      className={`app-shell is-atlas-ready${
        openingState === "opening"
          ? " is-atlas-concealed"
          : openingState === "leaving"
            ? " is-atlas-arriving"
            : ""
      }`}
    >
      <a className="skip-link" href="#atlas-title">
        跳到地图
      </a>
      <header
        className={`app-header${isHeaderLight ? " is-light" : ""}`}
        inert={isOpeningVisible || undefined}
      >
        <a className="wordmark" href="/" aria-label="未至首页">
          <span className="wordmark__seal">未</span>
          <span>
            <strong>未至</strong>
            <small>PRIVATE TRAVEL ATLAS</small>
          </span>
        </a>
        <div className="header-status">
          <span
            className={`connection-dot ${state.meta.serpApiConfigured ? "is-live" : ""}`}
          />
          {state.meta.serpApiConfigured
            ? `机票窗口 · 本月已查 ${state.meta.quota.usedThisMonth} / ${state.meta.quota.monthlyLimit} 次`
            : "私人旅行资料 · 仅存本机"}
        </div>
        <div className="header-actions">
          {selectedDestination && (
            <button
              className="header-text-button"
              type="button"
              onClick={() => openDrawer("edit")}
            >
              打开路书
            </button>
          )}
          <button
            className="button button--header"
            type="button"
            onClick={() => openDrawer("add")}
          >
            <PlusIcon />
            添加目的地
          </button>
        </div>
      </header>

      <main className="atlas-layout" inert={isOpeningVisible || undefined}>
        <TravelMap
          destinations={state.destinations}
          selectedId={selectedId}
          selectedFlight={
            selectedId ? state.flights[selectedId] : undefined
          }
          filters={filters}
          onSelect={setSelectedId}
          onAdd={() => openDrawer("add")}
          onEditSelected={() => openDrawer("edit")}
          onFiltersChange={setFilters}
        />
        <RecommendationRail
          recommendations={recommendations}
          flights={state.flights}
          meta={state.meta}
          selectedId={selectedId}
          isRefreshingAll={isRefreshingAll}
          onSelect={(id) => {
            setSelectedId(id);
            openDrawer("edit");
          }}
          onAdd={() => openDrawer("add")}
          onRefreshAll={() => void refreshAll(false)}
        />
      </main>

      {drawerMode && (
        <DestinationDrawer
          key={`${drawerMode}-${selectedDestination?.id || "new"}`}
          mode={drawerMode}
          isClosing={isDrawerClosing}
          destination={drawerMode === "edit" ? selectedDestination : null}
          allDestinations={state.destinations}
          flight={
            selectedDestination
              ? state.flights[selectedDestination.id]
              : undefined
          }
          isSaving={isSaving}
          isRefreshing={
            selectedDestination
              ? refreshingIds.has(selectedDestination.id)
              : false
          }
          isComparingAirports={
            selectedDestination
              ? comparingIds.has(selectedDestination.id)
              : false
          }
          onClose={closeDrawer}
          onSave={saveDestination}
          onDelete={
            drawerMode === "edit" && selectedDestination
              ? deleteDestination
              : null
          }
          onRefresh={
            drawerMode === "edit" && selectedDestination
              ? () => refreshDestination(selectedDestination)
              : null
          }
          onCompareAirports={
            drawerMode === "edit" && selectedDestination
              ? () => compareAirports(selectedDestination)
              : null
          }
        />
      )}

      <div
        className={`toast ${toast ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>

      {loadError && state && (
        <button
          className="connection-warning"
          type="button"
          onClick={() => void loadState()}
        >
          本地服务刚刚断开了，点击重试
        </button>
      )}
      {openingOverlay}
    </div>
  );
}
