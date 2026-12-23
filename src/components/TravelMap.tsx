import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import type { FeatureCollection, Geometry } from "geojson";
import type { Destination, FlightSnapshot, TravelFilters } from "../types";
import { daysBetween, formatShortDate } from "../lib/date";
import { evaluatePrice, type PriceEvaluation } from "../lib/budget";
import { getKindInfo } from "../lib/destinationKind";
import {
  formatTransitBadge,
  resolveAllConnectionPairs,
  resolveConnectionsFor,
} from "../lib/connections";
import {
  isFlightMonitored,
  secondaryEnglishName,
} from "../lib/destination";
import {
  inferSeason,
  isRecommendedMonth,
  seasonExperience,
  seasonMonthLabel,
} from "../lib/season";
import { BookIcon, CloseIcon, CompassIcon, PlusIcon } from "./AtlasIcons";
import { OceanBackdrop } from "./OceanBackdrop";

interface TravelMapProps {
  destinations: Destination[];
  selectedId: string | null;
  selectedFlight?: FlightSnapshot;
  filters: TravelFilters;
  onSelect: (id: string | null) => void;
  onAdd: () => void;
  onEditSelected: () => void;
  onFiltersChange: (next: TravelFilters) => void;
}

interface AtlasTopology {
  objects: {
    countries: Parameters<typeof feature>[1];
  };
}

interface GlobeView {
  lng: number; // center longitude in degrees (e.g. 88°E)
  lat: number; // center latitude in degrees (e.g. 32°N)
  scale: number; // projection radius in SVG units
}

const topology = worldAtlas as unknown as AtlasTopology;
const countries = feature(
  worldAtlas as never,
  topology.objects.countries,
) as unknown as FeatureCollection<Geometry>;

const GRATICULE_DATA = geoGraticule10();
const SPHERE_DATA = { type: "Sphere" as const };
const HOME_COORDS: [number, number] = [120.1536, 30.2875];

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 600;
const GLOBE_CX = 500;
const GLOBE_CY = 294;

const MIN_SCALE = 250;
const MAX_SCALE = 840;

const DEFAULT_VIEW: GlobeView = { lng: 86, lat: 32, scale: 390 };

const REGION_PRESETS: { id: string; label: string; view: GlobeView }[] = [
  { id: "eurasia", label: "欧亚全览", view: { lng: 76, lat: 34, scale: 365 } },
  { id: "east-asia", label: "中国与东亚", view: { lng: 108, lat: 31, scale: 540 } },
  { id: "europe", label: "欧洲", view: { lng: 12, lat: 46, scale: 620 } },
  { id: "sea", label: "东南亚", view: { lng: 105, lat: 5, scale: 520 } },
  { id: "oceania", label: "澳新", view: { lng: 156, lat: -30, scale: 470 } },
];

function clampLat(lat: number): number {
  return Math.max(-72, Math.min(72, lat));
}

function wrapLng(lng: number): number {
  let v = ((lng + 180) % 360 + 360) % 360 - 180;
  if (v === -180) v = 180;
  return v;
}

function shortestLngDelta(from: number, to: number): number {
  let diff = ((to - from + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function clampScale(scale: number): number {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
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
      : "等待机票刷新";
  }
  return `近 90 天 ${price.sampleCount} 个样本`;
}

export function TravelMap({
  destinations,
  selectedId,
  selectedFlight,
  filters,
  onSelect,
  onAdd,
  onEditSelected,
  onFiltersChange,
}: TravelMapProps) {
  const [view, setView] = useState<GlobeView>(DEFAULT_VIEW);
  const [isDragging, setIsDragging] = useState(false);
  const [isGlobeHovered, setIsGlobeHovered] = useState(false);

  const viewRef = useRef(view);
  viewRef.current = view;

  const animFrameRef = useRef(0);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    velLng: number;
    velLat: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velLng: 0,
    velLat: 0,
    moved: false,
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const prevSelectedIdRef = useRef<string | null>(selectedId);

  const stopMotion = useCallback(() => {
    if (animFrameRef.current) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
    }
  }, []);

  const flyTo = useCallback(
    (target: Partial<GlobeView>, durationMs = 760) => {
      stopMotion();
      const start = { ...viewRef.current };
      const goalLng = target.lng ?? start.lng;
      const goalLat = clampLat(target.lat ?? start.lat);
      const goalScale = clampScale(target.scale ?? start.scale);
      const dLng = shortestLngDelta(start.lng, goalLng);
      const dLat = goalLat - start.lat;
      const dScale = goalScale - start.scale;

      if (
        Math.abs(dLng) < 0.15 &&
        Math.abs(dLat) < 0.15 &&
        Math.abs(dScale) < 1
      ) {
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const raw = Math.min(1, (now - startTime) / durationMs);
        // Smooth cubic ease-out
        const eased = 1 - Math.pow(1 - raw, 3);
        const next: GlobeView = {
          lng: wrapLng(start.lng + dLng * eased),
          lat: clampLat(start.lat + dLat * eased),
          scale: clampScale(start.scale + dScale * eased),
        };
        setView(next);
        if (raw < 1) {
          animFrameRef.current = window.requestAnimationFrame(step);
        } else {
          animFrameRef.current = 0;
        }
      };
      animFrameRef.current = window.requestAnimationFrame(step);
    },
    [stopMotion],
  );

  // Smoothly rotate the globe to the newly selected destination when selection changes.
  useEffect(() => {
    if (!selectedId || selectedId === prevSelectedIdRef.current) return;
    prevSelectedIdRef.current = selectedId;
    const target = destinations.find((item) => item.id === selectedId);
    if (!target) return;
    flyTo(
      {
        lng: target.coordinates.lng,
        lat: clampLat(target.coordinates.lat),
        scale: Math.max(viewRef.current.scale, 430),
      },
      780,
    );
  }, [destinations, flyTo, selectedId]);

  useEffect(() => () => stopMotion(), [stopMotion]);

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    // Let clicks on interactive pin buttons work naturally unless dragged
    stopMotion();
    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      velLng: 0,
      velLat: 0,
      moved: false,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    const totalMove = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    if (totalMove > 4) {
      drag.moved = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    const sensitivity = 92 / viewRef.current.scale;
    const deltaLng = -dx * sensitivity;
    const deltaLat = dy * sensitivity * 0.85;

    drag.velLng = drag.velLng * 0.45 + (deltaLng / dt) * 16 * 0.55;
    drag.velLat = drag.velLat * 0.45 + (deltaLat / dt) * 16 * 0.55;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = now;

    setView((current) => ({
      ...current,
      lng: wrapLng(current.lng + deltaLng),
      lat: clampLat(current.lat + deltaLat),
    }));
  };

  const finishDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    drag.active = false;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    // Gentle physical momentum glide after release
    let vLng = Math.max(-4.2, Math.min(4.2, drag.velLng));
    let vLat = Math.max(-2.6, Math.min(2.6, drag.velLat));
    if (Math.hypot(vLng, vLat) < 0.08) {
      if (!drag.moved && selectedId) {
        onSelect(null);
      }
      return;
    }

    const glide = () => {
      vLng *= 0.92;
      vLat *= 0.9;
      if (Math.hypot(vLng, vLat) < 0.03) {
        animFrameRef.current = 0;
        return;
      }
      setView((current) => ({
        ...current,
        lng: wrapLng(current.lng + vLng),
        lat: clampLat(current.lat + vLat),
      }));
      animFrameRef.current = window.requestAnimationFrame(glide);
    };
    animFrameRef.current = window.requestAnimationFrame(glide);
  };

  const zoomBy = (factor: number) => {
    flyTo({ scale: clampScale(viewRef.current.scale * factor) }, 360);
  };

  // Ultra-subtle breathing idle drift when user is not interacting or inspecting a city
  useEffect(() => {
    if (isDragging || isGlobeHovered || selectedId) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      if (!animFrameRef.current) {
        setView((current) => ({
          ...current,
          lng: wrapLng(current.lng + dt * 0.00055),
        }));
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [isDragging, isGlobeHovered, selectedId]);

  // Build live 3D orthographic projection for current rotation & zoom
  const projection = useMemo(
    () =>
      geoOrthographic()
        .translate([GLOBE_CX, GLOBE_CY])
        .scale(view.scale)
        .rotate([-view.lng, -view.lat, 0])
        .clipAngle(90),
    [view.lat, view.lng, view.scale],
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);
  const spherePath = useMemo(
    () => pathGenerator(SPHERE_DATA) || "",
    [pathGenerator],
  );
  const graticulePath = useMemo(
    () => pathGenerator(GRATICULE_DATA) || "",
    [pathGenerator],
  );
  const countriesPath = useMemo(
    () => pathGenerator(countries) || "",
    [pathGenerator],
  );

  const viewCenter: [number, number] = useMemo(
    () => [view.lng, view.lat],
    [view.lat, view.lng],
  );

  const isVisibleOnGlobe = useCallback(
    (coords: [number, number]) =>
      geoDistance(coords, viewCenter) < Math.PI / 2 - 0.03,
    [viewCenter],
  );

  const homeVisible = isVisibleOnGlobe(HOME_COORDS);
  const homePoint = homeVisible ? projection(HOME_COORDS) : null;

  const selected = destinations.find((item) => item.id === selectedId);
  const selectedPoint =
    selected && isVisibleOnGlobe([selected.coordinates.lng, selected.coordinates.lat])
      ? projection([selected.coordinates.lng, selected.coordinates.lat])
      : null;

  const currentMonth = new Date().getMonth() + 1;
  const monitoredCount = destinations.filter((destination) =>
    isFlightMonitored(destination),
  ).length;
  const seasonalCount = destinations.filter(
    (destination) =>
      isFlightMonitored(destination) &&
      isRecommendedMonth(inferSeason(destination), currentMonth),
  ).length;
  const selectedSeason = selected ? inferSeason(selected) : null;
  const selectedInSeason = selected
    ? isRecommendedMonth(inferSeason(selected), currentMonth)
    : false;
  const selectedOption = selectedFlight?.options[0] ?? null;
  const selectedPrice = evaluatePrice(
    selectedFlight,
    selectedOption?.departureDate ?? null,
  );
  const selectedMonitored = selected ? isFlightMonitored(selected) : true;
  const selectedSecondaryEn = selected ? secondaryEnglishName(selected) : "";

  const allConnectionPairs = useMemo(
    () => resolveAllConnectionPairs(destinations),
    [destinations],
  );

  const selectedConnections = useMemo(
    () => (selected ? resolveConnectionsFor(selected, destinations) : []),
    [destinations, selected],
  );

  const pins = useMemo(
    () =>
      destinations
        .map((destination) => {
          const coords: [number, number] = [
            destination.coordinates.lng,
            destination.coordinates.lat,
          ];
          const angularDist = geoDistance(coords, viewCenter);
          if (angularDist >= Math.PI / 2 - 0.03) return null;
          const point = projection(coords);
          if (!Array.isArray(point)) return null;
          const horizonFade =
            angularDist > 1.25
              ? Math.max(0.18, 1 - (angularDist - 1.25) / 0.3)
              : 1;
          return { destination, point, horizonFade };
        })
        .filter(
          (
            item,
          ): item is {
            destination: Destination;
            point: [number, number];
            horizonFade: number;
          } => item !== null,
        )
        .sort((a, b) => {
          const aSelected = a.destination.id === selectedId ? 1 : 0;
          const bSelected = b.destination.id === selectedId ? 1 : 0;
          if (aSelected !== bSelected) return aSelected - bSelected;
          return a.point[1] - b.point[1];
        }),
    [destinations, projection, selectedId, viewCenter],
  );

  const geodesicPath = useCallback(
    (from: [number, number], to: [number, number]): string =>
      pathGenerator({
        type: "LineString",
        coordinates: [from, to],
      }) || "",
    [pathGenerator],
  );

  return (
    <section className="atlas-canvas" aria-labelledby="atlas-title">
      <OceanBackdrop />
      <div className="atlas-map-wrap atlas-globe-wrap">
        <div className="atlas-map-corner atlas-map-corner--tl" />
        <div className="atlas-map-corner atlas-map-corner--tr" />
        <div className="atlas-map-corner atlas-map-corner--bl" />
        <div className="atlas-map-corner atlas-map-corner--br" />
        <svg
          ref={svgRef}
          className={`atlas-map atlas-globe${isDragging ? " is-dragging" : ""}`}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          role="img"
          aria-label="可拖拽旋转的 3D 地球仪旅行地图"
          onPointerEnter={() => setIsGlobeHovered(true)}
          onPointerLeave={() => setIsGlobeHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <defs>
            <radialGradient id="atlas-globe-shade" cx="36%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#7EB0CC" stopOpacity="0.98" />
              <stop offset="44%" stopColor="#4A7A9A" stopOpacity="0.98" />
              <stop offset="80%" stopColor="#2A4E6A" stopOpacity="0.99" />
              <stop offset="100%" stopColor="#1B354A" stopOpacity="1" />
            </radialGradient>
            <radialGradient id="atlas-globe-rim" cx="50%" cy="50%" r="50%">
              <stop offset="84%" stopColor="#8AB4CD" stopOpacity="0" />
              <stop offset="95%" stopColor="#D4E7F2" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F2F5F8" stopOpacity="0.72" />
            </radialGradient>
            <linearGradient id="atlas-land-wash" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FAFBFD" />
              <stop offset="52%" stopColor="#ECEFF3" />
              <stop offset="100%" stopColor="#D6E0E9" />
            </linearGradient>
          </defs>

          {/* Solid 3D globe sphere floating cleanly above the shimmering ocean backdrop */}
          <path
            className="atlas-globe__sphere"
            d={spherePath}
            fill="url(#atlas-globe-shade)"
          />
          <path className="atlas-graticule" d={graticulePath} />
          <path className="atlas-coast-shadow" d={countriesPath} />
          <path
            className="atlas-land"
            d={countriesPath}
            fill="url(#atlas-land-wash)"
          />
          <path className="atlas-coastline" d={countriesPath} />
          <path
            className="atlas-globe__atmosphere"
            d={spherePath}
            fill="url(#atlas-globe-rim)"
          />

          {/* Quiet 3D great-circle flight arcs from Hangzhou */}
          {destinations
            .filter((destination) => destination.id !== selectedId)
            .map((destination) => {
              const d = geodesicPath(HOME_COORDS, [
                destination.coordinates.lng,
                destination.coordinates.lat,
              ]);
              if (!d) return null;
              return (
                <path
                  className="atlas-route atlas-route--quiet"
                  d={d}
                  key={`route-${destination.id}`}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}

          {/* Highlighted 3D great-circle arc for selected destination */}
          {selected && (
            <>
              <path
                className="atlas-route__shadow"
                d={geodesicPath(HOME_COORDS, [
                  selected.coordinates.lng,
                  selected.coordinates.lat,
                ])}
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="atlas-route atlas-route-active"
                d={geodesicPath(HOME_COORDS, [
                  selected.coordinates.lng,
                  selected.coordinates.lat,
                ])}
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}

          {/* Combinable multi-city 3D great-circle transit arcs */}
          {allConnectionPairs.map((pair) => {
            const fromCoords: [number, number] = [
              pair.from.coordinates.lng,
              pair.from.coordinates.lat,
            ];
            const toCoords: [number, number] = [
              pair.to.coordinates.lng,
              pair.to.coordinates.lat,
            ];
            const d = geodesicPath(fromCoords, toCoords);
            if (!d) return null;
            const isActive =
              selectedId === pair.from.id || selectedId === pair.to.id;
            const midCoords = geoInterpolate(fromCoords, toCoords)(0.5);
            const midVisible = isVisibleOnGlobe(midCoords);
            const midPoint = midVisible ? projection(midCoords) : null;
            const badgeText = formatTransitBadge(pair.mode, pair.duration);
            const badgeWidth = Math.max(
              84,
              Math.min(182, badgeText.length * 8.4 + 20),
            );
            return (
              <g
                className={`atlas-link-group${isActive ? " is-active" : ""}`}
                key={`link-${pair.id}`}
              >
                <path
                  className={`atlas-link-arc${isActive ? " is-active" : ""}`}
                  d={d}
                  vectorEffect="non-scaling-stroke"
                />
                {isActive && midPoint && (
                  <g
                    className="atlas-link-badge"
                    transform={`translate(${midPoint[0].toFixed(1)} ${(midPoint[1] - 12).toFixed(1)})`}
                  >
                    <rect
                      x={(-badgeWidth / 2).toFixed(1)}
                      y="-10"
                      width={badgeWidth.toFixed(1)}
                      height="19"
                      rx="9.5"
                    />
                    <text textAnchor="middle" y="2.8">
                      {badgeText}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {homePoint && (
            <g
              className="atlas-home"
              transform={`translate(${homePoint[0]} ${homePoint[1]})`}
              aria-label="出发地杭州"
            >
              <circle className="atlas-home__orbit" r="13" />
              <circle className="atlas-home__dot" r="3.4" />
              <path className="atlas-home__line" d="M11 0H31" />
              <text x="35" y="3.5">杭州 · 出发点</text>
            </g>
          )}

          {pins.map(({ destination, point, horizonFade }, index) => {
            const isSelected = destination.id === selectedId;
            const monitored = isFlightMonitored(destination);
            const isRevisit =
              destination.status === "visited" && Boolean(destination.revisit);
            const kindInfo = getKindInfo(destination);
            const isSpot = kindInfo.kind === "spot";
            const season = inferSeason(destination);
            const inSeason = isRecommendedMonth(season, currentMonth);
            const labelOnLeft = point[0] > VIEW_WIDTH - 220;
            const labelBelow = point[1] < 86;
            const direction = labelOnLeft ? -1 : 1;
            const labelOffsetX = direction * 20;
            const labelAnchor = labelOnLeft ? "end" : "start";
            const labelY = labelBelow ? 28 : -20;
            const plateWidth = isSelected ? 156 : 136;
            const plateX = labelOnLeft
              ? labelOffsetX - plateWidth
              : labelOffsetX - 4;
            const plateY = labelBelow ? 10 : -35;
            const pinSubtext = !monitored
              ? "已走过 · 纪念足迹"
              : isRevisit
                ? inSeason
                  ? "再去一次 · 正当时"
                  : `再去一次 · ${seasonMonthLabel(season)}`
                : inSeason
                  ? `${destination.placeCode} · 眼下正当时`
                  : `${destination.placeCode} · ${seasonMonthLabel(season)}`;
            return (
              <g
                className={`atlas-pin atlas-waypoint ${isSelected ? "is-selected" : ""} ${!monitored ? "is-visited" : ""} ${isRevisit ? "is-revisit" : ""} ${monitored && inSeason ? "is-in-season" : ""} ${isSpot ? "is-spot" : ""}`}
                key={destination.id}
                transform={`translate(${point[0]} ${point[1]})`}
                style={{ opacity: isSelected ? 1 : horizonFade }}
                role="button"
                tabIndex={0}
                aria-label={`查看${destination.name}`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!dragStateRef.current.moved) {
                    onSelect(destination.id);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(destination.id);
                  }
                }}
              >
                <circle className="atlas-pin__hit" r="14" />
                {((monitored && inSeason) || isSelected) && (
                  <circle
                    className="atlas-waypoint__pulse"
                    r={isSelected ? 16 : 12}
                  />
                )}
                <circle
                  className="atlas-waypoint__glow"
                  r={isSelected ? 11 : monitored ? 8 : 5.5}
                />
                {isSpot ? (
                  <path
                    className="atlas-waypoint__star"
                    d="M0 -7.5 L2.2 -2.2 L7.5 0 L2.2 2.2 L0 7.5 L-2.2 2.2 L-7.5 0 L-2.2 -2.2 Z"
                  />
                ) : (
                  <>
                    <circle
                      className="atlas-waypoint__ring"
                      r={isSelected ? 6.5 : monitored ? 5 : 3.2}
                    />
                    <circle
                      className="atlas-waypoint__core"
                      r={isSelected ? 3.2 : monitored ? 2.5 : 1.7}
                    />
                  </>
                )}
                <g className="atlas-pin__label">
                  <rect
                    className="atlas-pin__plate"
                    x={plateX}
                    y={plateY}
                    width={plateWidth}
                    height="29"
                  />
                  <rect
                    className="atlas-pin__plate-accent"
                    x={labelOnLeft ? plateX + plateWidth - 2 : plateX}
                    y={plateY}
                    width="2"
                    height="29"
                  />
                  <line
                    className="atlas-pin__stem"
                    x1={direction * 9}
                    x2={labelOnLeft ? plateX + plateWidth : plateX}
                    y1={labelBelow ? 6 : -6}
                    y2={labelBelow ? plateY + 8 : plateY + 21}
                  />
                  <text
                    className="atlas-pin__name"
                    textAnchor={labelAnchor}
                    x={labelOffsetX}
                    y={labelY - 2}
                  >
                    <tspan className="atlas-pin__index">
                      {String(index + 1).padStart(2, "0")} /{" "}
                    </tspan>
                    {destination.name}
                  </text>
                  <text
                    className="atlas-pin__season"
                    textAnchor={labelAnchor}
                    x={labelOffsetX}
                    y={labelY + 10}
                  >
                    {pinSubtext}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Interactive Globe Controls: region quick-fly + zoom */}
        <div className="globe-controls" aria-label="地球仪视角控制">
          <div className="globe-presets">
            {REGION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => flyTo(preset.view, 760)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="globe-zoom">
            <button
              type="button"
              aria-label="放大地球仪"
              onClick={() => zoomBy(1.24)}
            >
              +
            </button>
            <button
              type="button"
              aria-label="缩小地球仪"
              onClick={() => zoomBy(0.8)}
            >
              −
            </button>
          </div>
          <span className="globe-hint">左右拖拽旋转地球</span>
        </div>

        {destinations.length === 0 && (
          <div className="atlas-empty">
            <span className="atlas-empty__mark">01</span>
            <PinSketch />
            <h2>地图还空着。</h2>
            <p>先收下第一个非去不可的地方。机票和攻略，可以之后慢慢补。</p>
            <button className="button button--ink" type="button" onClick={onAdd}>
              <PlusIcon />
              钉下第一处远方
            </button>
          </div>
        )}
      </div>

      <div className="atlas-copy">
        <p className="atlas-kicker">
          PRIVATE EXPEDITION ARCHIVE · VOL. {new Date().getFullYear()}
        </p>
        <h1 id="atlas-title">
          <span>未至之境</span>
          <small>THE PLACES YET TO BE.</small>
        </h1>
        <p className="atlas-copy__intro">
          把所有想去的地方收进同一颗星球。左右拨动地球仪，看哪里的季节正好、
          哪一张机票值得出发。
        </p>
        <dl className="atlas-stats" aria-label="目的地概况">
          <div>
            <dt>MONITORED PLACES</dt>
            <dd>{String(monitoredCount).padStart(2, "0")}</dd>
            <span>处监测机票</span>
          </div>
          <div>
            <dt>IN SEASON NOW</dt>
            <dd>{String(seasonalCount).padStart(2, "0")}</dd>
            <span>处正当时</span>
          </div>
        </dl>
      </div>

      <CompassIcon className="atlas-compass" />
      <div className="atlas-caption atlas-caption--top">
        INTERACTIVE GLOBE · {Math.abs(view.lat).toFixed(1)}°
        {view.lat >= 0 ? "N" : "S"} / {Math.abs(view.lng).toFixed(1)}°
        {view.lng >= 0 ? "E" : "W"}
      </div>
      <div className="atlas-caption atlas-caption--bottom">
        30.28° N / 120.15° E · 杭州出发
      </div>
      <div className="atlas-edge-label atlas-edge-label--left">W</div>
      <div className="atlas-edge-label atlas-edge-label--right">E</div>

      <button
        className="atlas-scroll-cue"
        type="button"
        onClick={() =>
          document
            .getElementById("recommendation-title")
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      >
        <span>下滑查看此刻值得出发</span>
        <span className="atlas-scroll-cue__arrow" aria-hidden="true">
          ↓
        </span>
      </button>

      {selected && (
        <aside
          className="atlas-dossier"
          key={selected.id}
          aria-label={`${selected.name}旅行速览`}
        >
          <div className="atlas-dossier__topline">
            <span>
              {getKindInfo(selected).label} · {selected.airportName || selected.placeCode} ({selected.placeCode})
            </span>
            <span className="atlas-dossier__topline-right">
              <span>
                {selectedPoint
                  ? `${selected.coordinates.lat.toFixed(1)}° / ${selected.coordinates.lng.toFixed(1)}°`
                  : "转至正面"}
              </span>
              <button
                type="button"
                className="atlas-dossier__close"
                aria-label="收起档案卡片"
                onClick={() => onSelect(null)}
              >
                <CloseIcon />
              </button>
            </span>
          </div>
          <div className="atlas-dossier__title">
            <span>{String(destinations.indexOf(selected) + 1).padStart(2, "0")}</span>
            <div>
              <strong>
                {selected.name}
                {selected.status === "visited" && (
                  <em
                    className={`atlas-dossier__badge${selected.revisit ? " is-revisit" : ""}`}
                  >
                    {selected.revisit ? "去过 · 想再去" : "已走过 · 停测"}
                  </em>
                )}
              </strong>
              {selectedSecondaryEn && <small>{selectedSecondaryEn}</small>}
              {selected.airportNote && (
                <small className="atlas-dossier__airport-note">
                  {selected.airportNote}
                </small>
              )}
            </div>
          </div>
          <div className="atlas-dossier__facts">
            <div>
              <span>推荐季节</span>
              <strong>{seasonMonthLabel(selectedSeason ?? inferSeason(selected))}</strong>
              <small className={selectedInSeason ? "is-positive" : ""}>
                {selectedInSeason
                  ? "眼下正当时"
                  : seasonExperience(selectedSeason ?? inferSeason(selected))}
              </small>
            </div>
            <div>
              <span>往返机票（含税参考）</span>
              <strong>
                {!selectedMonitored
                  ? "已停止监测"
                  : automaticPriceLabel(selectedPrice)}
              </strong>
              <small title={selectedOption ? automaticPriceDetail(selectedPrice) : undefined}>
                {!selectedMonitored
                  ? "标记为暂不再去 · 不刷新机票"
                  : selectedOption
                    ? `${formatShortDate(selectedOption.departureDate)} — ${formatShortDate(selectedOption.returnDate)} · 往返 ${daysBetween(selectedOption.departureDate, selectedOption.returnDate)} 天`
                    : `建议往返 ${selected.preferredDays[0] || 5} 天`}
              </small>
            </div>
          </div>

          {selectedConnections.length > 0 && (
            <div className="atlas-dossier__connections">
              <span>顺路可一起去</span>
              <div className="atlas-dossier__connection-list">
                {selectedConnections.map((conn) => (
                  <button
                    key={conn.targetId}
                    type="button"
                    className="atlas-dossier__connection-chip"
                    onClick={() => onSelect(conn.targetId)}
                    title={conn.note || undefined}
                  >
                    <strong>
                      {selected.name} → {conn.target.name}
                    </strong>
                    <em>{formatTransitBadge(conn.mode, conn.duration)}</em>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            className="atlas-dossier__action"
            type="button"
            onClick={onEditSelected}
          >
            <BookIcon />
            打开 {selected.name} 旅行档案
          </button>
        </aside>
      )}

      <div className="atlas-filter" aria-label="旅行窗口筛选">
        <div className="atlas-filter__lead">
          <span>什么时候有空</span>
          <strong>
            {filters.windowDays === 0
              ? "自定义日期"
              : filters.windowDays === 7
                ? "一周内出发"
                : filters.windowDays === 30
                  ? "未来一个月内"
                  : "未来三个月内"}
          </strong>
        </div>
        <div className="segmented">
          {[7, 30, 90].map((days) => (
            <button
              className={filters.windowDays === days ? "is-active" : ""}
              key={days}
              type="button"
              onClick={() => onFiltersChange({ ...filters, windowDays: days })}
            >
              {days} 天
            </button>
          ))}
          <button
            className={filters.windowDays === 0 ? "is-active" : ""}
            type="button"
            onClick={() => onFiltersChange({ ...filters, windowDays: 0 })}
          >
            自定义
          </button>
        </div>
        <label className="compact-select">
          <span>往返</span>
          <select
            value={filters.maxTripDays ?? ""}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                maxTripDays: event.target.value
                  ? Number(event.target.value)
                  : null,
              })
            }
          >
            <option value="">不限天数</option>
            <option value="3">3 天内</option>
            <option value="5">5 天内</option>
            <option value="7">7 天内</option>
            <option value="10">10 天内</option>
          </select>
        </label>
        <label className="check-control">
          <input
            type="checkbox"
            checked={filters.seasonOnly}
            onChange={(event) =>
              onFiltersChange({ ...filters, seasonOnly: event.target.checked })
            }
          />
          <span>只看正当时</span>
        </label>
      </div>

      {filters.windowDays === 0 && (
        <div className="atlas-custom-dates">
          <label>
            <span>出发不早于</span>
            <input
              type="date"
              value={filters.customStart}
              onChange={(event) =>
                onFiltersChange({ ...filters, customStart: event.target.value })
              }
            />
          </label>
          <span className="atlas-date-separator">至</span>
          <label>
            <span>出发不晚于</span>
            <input
              type="date"
              value={filters.customEnd}
              onChange={(event) =>
                onFiltersChange({ ...filters, customEnd: event.target.value })
              }
            />
          </label>
        </div>
      )}
    </section>
  );
}

function PinSketch() {
  return (
    <svg className="atlas-empty__pin" viewBox="0 0 86 106" aria-hidden="true">
      <path d="M43 4C24 4 10 18 10 37c0 24 33 54 33 54s33-30 33-54C76 18 62 4 43 4Z" />
      <circle cx="43" cy="36" r="13" />
      <path d="M43 10v13M15 37h12M59 37h12M43 101v4" />
    </svg>
  );
}
