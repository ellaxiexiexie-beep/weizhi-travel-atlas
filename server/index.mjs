import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildArrivalRoutePlan,
  findNearestAirport,
  getAirportInfo,
  searchAllPlaces,
} from "./places.mjs";

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dataDir = path.resolve(process.env.DATA_DIR || path.join(projectRoot, "data"));
const distDir = path.join(projectRoot, "dist");
const port = Number(process.env.PORT || 4174);

const paths = {
  wishlist: path.join(dataDir, "wishlist.json"),
  flights: path.join(dataDir, "flight-cache.json"),
  meta: path.join(dataDir, "meta.json"),
};

const defaults = {
  wishlist: { destinations: [] },
  flights: { destinations: {} },
  meta: {
    quotaMonth: "",
    successfulRequests: 0,
    automaticRequests: 0,
    lastAutoRefreshAt: null,
  },
};

let writeQueue = Promise.resolve();
let serpApiKey = process.env.SERPAPI_KEY || "";

await loadEnv(path.join(projectRoot, ".env.local"));
serpApiKey = process.env.SERPAPI_KEY || serpApiKey;
await ensureDataFiles();

async function loadEnv(filePath) {
  if (!existsSync(filePath)) return;
  const source = await readFile(filePath, "utf8");
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator <= 0) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function ensureDataFiles() {
  await mkdir(dataDir, { recursive: true });
  await Promise.all(
    Object.entries(paths).map(async ([key, filePath]) => {
      if (!existsSync(filePath)) await writeJson(filePath, defaults[key]);
    }),
  );
}

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return structuredClone(fallback);
    throw new Error(`无法读取数据文件 ${path.basename(filePath)}`);
  }
}

async function writeJson(filePath, value) {
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  const backupPath = `${filePath}.bak`;
  if (existsSync(filePath)) {
    await copyFile(filePath, backupPath).catch(() => undefined);
  }
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

function writeWithLock(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => undefined);
  return next;
}

function todayIso(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function normalizeQuota(meta) {
  const month = currentMonth();
  if (meta.quotaMonth !== month) {
    return {
      ...meta,
      quotaMonth: month,
      successfulRequests: 0,
      automaticRequests: 0,
    };
  }
  return {
    ...meta,
    successfulRequests: Number(meta.successfulRequests) || 0,
    automaticRequests: Number(meta.automaticRequests) || 0,
  };
}

function publicMeta(meta) {
  const normalized = normalizeQuota(meta);
  return {
    serpApiConfigured: Boolean(serpApiKey),
    serverTime: new Date().toISOString(),
    quota: {
      monthlyLimit: 250,
      autoLimit: 200,
      usedThisMonth: normalized.successfulRequests,
      remainingThisMonth: Math.max(0, 250 - normalized.successfulRequests),
    },
    lastAutoRefreshAt: normalized.lastAutoRefreshAt,
  };
}

function isDestinationFlightMonitored(destination) {
  return destination.status !== "visited" || Boolean(destination.revisit);
}

function normalizeDestination(input, previous = null) {
  if (!input || typeof input !== "object") {
    throw httpError(400, "目的地资料不完整");
  }
  const name = String(input.name || previous?.name || "").trim();
  const lat = Number(input.coordinates?.lat ?? previous?.coordinates?.lat);
  const lng = Number(input.coordinates?.lng ?? previous?.coordinates?.lng);
  if (!name) throw httpError(400, "请填写目的地名称");
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw httpError(400, "目的地坐标无效");
  }

  let placeCode = String(input.placeCode || previous?.placeCode || "")
    .trim()
    .toUpperCase();
  let airportName = String(
    input.airportName !== undefined
      ? input.airportName
      : previous?.airportName || "",
  ).trim();
  let airportNote = String(
    input.airportNote !== undefined
      ? input.airportNote
      : previous?.airportNote || "",
  ).trim();

  if (!/^[A-Z]{3}$/.test(placeCode)) {
    const nearest = findNearestAirport(lat, lng);
    if (!nearest) {
      throw httpError(400, "未能匹配到最近机场，请填写 3 位机场代码");
    }
    placeCode = nearest.code;
    if (!airportName) airportName = nearest.zhName;
    if (!airportNote) {
      airportNote = buildArrivalRoutePlan(name, nearest);
    }
  } else if (!airportName) {
    const known = getAirportInfo(placeCode);
    if (known) airportName = known.zhName;
  }

  const originAirports = (Array.isArray(input.originAirports)
    ? input.originAirports
    : String(input.originAirports || "").split(",")
  )
    .map((item) => String(item).trim().toUpperCase())
    .filter((item) => /^[A-Z]{3}$/.test(item));

  const months = Array.isArray(input.recommendedMonths)
    ? input.recommendedMonths
    : [];
  const days = Array.isArray(input.preferredDays) ? input.preferredDays : [];
  const now = new Date().toISOString();
  const guide = input.guide ?? previous?.guide ?? {};
  const status = ["wishlist", "planned", "visited"].includes(input.status)
    ? input.status
    : previous?.status || "wishlist";
  const revisit =
    status === "visited"
      ? Boolean(input.revisit !== undefined ? input.revisit : previous?.revisit)
      : false;
  const englishName = String(
    input.englishName !== undefined
      ? input.englishName
      : previous?.englishName || "",
  ).trim();

  return {
    id: previous?.id || randomUUID(),
    name,
    englishName,
    countryCode: String(
      input.countryCode || previous?.countryCode || "",
    )
      .trim()
      .toUpperCase(),
    placeCode,
    airportName,
    airportNote,
    coordinates: { lat, lng },
    originAirports: originAirports.length > 0 ? originAirports : ["HGH"],
    budgetCny:
      input.budgetCny === "" || input.budgetCny == null
        ? null
        : Math.max(0, Math.round(Number(input.budgetCny) || 0)),
    preferredDays: [
      ...new Set(
        days
          .map((item) => Math.round(Number(item)))
          .filter((item) => item >= 1 && item <= 30),
      ),
    ].sort((a, b) => a - b),
    recommendedMonths: [
      ...new Set(
        months
          .map((item) => Math.round(Number(item)))
          .filter((item) => item >= 1 && item <= 12),
      ),
    ].sort((a, b) => a - b),
    seasonNote: String(input.seasonNote || previous?.seasonNote || "").trim(),
    status,
    revisit,
    connections: Array.isArray(input.connections)
      ? input.connections
          .filter((item) => item && typeof item === "object" && item.targetId)
          .map((item) => ({
            targetId: String(item.targetId).trim(),
            mode: String(item.mode || "").trim() || "大巴",
            duration: String(item.duration || "").trim(),
            note: String(item.note || "").trim(),
          }))
      : Array.isArray(previous?.connections)
        ? previous.connections
        : [],
    guide: {
      markdown: String(guide.markdown || ""),
      links: Array.isArray(guide.links) ? guide.links : [],
      checklist: Array.isArray(guide.checklist) ? guide.checklist : [],
      itinerary: Array.isArray(guide.itinerary)
        ? guide.itinerary.map((item, index) => ({
            id: String(item.id || randomUUID()),
            day: Math.max(1, Math.round(Number(item.day) || index + 1)),
            title: String(item.title || "").trim(),
            note: String(item.note || "").trim(),
          }))
        : [],
    },
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };
}

function refreshSnapshotState(snapshot) {
  if (!snapshot) return snapshot;
  const priceObservations = Array.isArray(snapshot.priceObservations)
    ? snapshot.priceObservations
    : [];
  const priceBaselines = Array.isArray(snapshot.priceBaselines)
    ? snapshot.priceBaselines
    : aggregatePriceBaselines(priceObservations);
  const normalized = {
    ...snapshot,
    priceObservations,
    priceBaselines,
  };
  if (snapshot.state === "error" || snapshot.state === "unconfigured") {
    return normalized;
  }
  if (!snapshot.fetchedAt) return { ...normalized, state: "empty" };
  const age = Date.now() - new Date(snapshot.fetchedAt).getTime();
  return {
    ...normalized,
    state: age > 24 * 60 * 60 * 1000 ? "stale" : snapshot.state,
  };
}

function tripLengthBetween(departureDate, returnDate) {
  const departure = Date.parse(departureDate);
  const returning = Date.parse(returnDate);
  if (!Number.isFinite(departure) || !Number.isFinite(returning)) return null;
  const days = Math.round((returning - departure) / 86_400_000);
  return days > 0 ? days : null;
}

function monthNumber(dateValue) {
  const value = String(dateValue || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12 ? month : null;
}

function aggregatePriceBaselines(observations) {
  const groups = new Map();
  for (const observation of observations) {
    const month = Number(observation?.month);
    const tripLengthDays = Number(observation?.tripLengthDays);
    const priceCny = Number(observation?.priceCny);
    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(tripLengthDays) ||
      tripLengthDays < 1 ||
      !Number.isFinite(priceCny) ||
      priceCny <= 0
    ) {
      continue;
    }
    const key = `${month}:${tripLengthDays}`;
    const current = groups.get(key) || {
      month,
      tripLengthDays,
      totalCny: 0,
      sampleCount: 0,
      lastObservedAt: "",
    };
    current.totalCny += priceCny;
    current.sampleCount += 1;
    current.lastObservedAt =
      String(observation.observedAt || "") > current.lastObservedAt
        ? String(observation.observedAt || "")
        : current.lastObservedAt;
    groups.set(key, current);
  }

  return [...groups.values()]
    .map(({ totalCny, ...baseline }) => ({
      ...baseline,
      averageCny: Math.round(totalCny / baseline.sampleCount),
    }))
    .sort(
      (a, b) =>
        a.month - b.month || a.tripLengthDays - b.tripLengthDays,
    );
}

function priceObservationsFromOptions(options, tripLengthDays, observedAt) {
  const lowestByMonth = new Map();
  for (const option of options) {
    const days = tripLengthBetween(option.departureDate, option.returnDate);
    const month = monthNumber(option.departureDate);
    const priceCny = Number(option.priceCny);
    if (
      days !== tripLengthDays ||
      month == null ||
      !Number.isFinite(priceCny) ||
      priceCny <= 0
    ) {
      continue;
    }
    const current = lowestByMonth.get(month);
    if (!current || priceCny < current.priceCny) {
      lowestByMonth.set(month, {
        priceCny: Math.round(priceCny),
        departureDate: option.departureDate,
        returnDate: option.returnDate,
        month,
        tripLengthDays,
        observedAt,
      });
    }
  }
  return [...lowestByMonth.values()];
}

async function getState() {
  const [wishlist, flights, meta] = await Promise.all([
    readJson(paths.wishlist, defaults.wishlist),
    readJson(paths.flights, defaults.flights),
    readJson(paths.meta, defaults.meta),
  ]);
  const normalizedFlights = Object.fromEntries(
    Object.entries(flights.destinations || {}).map(([key, snapshot]) => [
      key,
      refreshSnapshotState(snapshot),
    ]),
  );
  return {
    destinations: Array.isArray(wishlist.destinations)
      ? wishlist.destinations
      : [],
    flights: normalizedFlights,
    meta: publicMeta(meta),
  };
}

async function searchPlaces(query) {
  return searchAllPlaces(query);
}

function parsePrice(value) {
  if (typeof value === "number") return value;
  const match = String(value ?? "").replaceAll(",", "").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

async function fetchFlightSnapshot(
  destination,
  tripLengthDays,
  overrideArrivalCode = null,
) {
  if (!serpApiKey) {
    return {
      state: "unconfigured",
      error: "还没有配置机票数据密钥",
    };
  }
  const arrivalCode = String(overrideArrivalCode || destination.placeCode || "")
    .trim()
    .toUpperCase();
  const length = Math.max(1, Math.min(30, Math.round(tripLengthDays || 5)));
  const rangeStart = todayIso(1);
  const rangeEnd = todayIso(90);
  const endpoint = new URL("https://serpapi.com/search");
  endpoint.searchParams.set("engine", "google_flights_calendar");
  endpoint.searchParams.set("departure_id", destination.originAirports[0] || "HGH");
  endpoint.searchParams.set("arrival_id", arrivalCode);
  endpoint.searchParams.set("date_range_start", rangeStart);
  endpoint.searchParams.set("date_range_end", rangeEnd);
  endpoint.searchParams.set("round_trip_days", String(length));
  endpoint.searchParams.set("type", "1");
  endpoint.searchParams.set("currency", "CNY");
  endpoint.searchParams.set("travel_class", "1");
  endpoint.searchParams.set("adults", "1");
  endpoint.searchParams.set("hl", "zh-cn");
  endpoint.searchParams.set("api_key", serpApiKey);

  const response = await fetch(endpoint, { signal: AbortSignal.timeout(25_000) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.error) {
    throw new Error(
      String(body.error || `机票服务返回 ${response.status}`).slice(0, 180),
    );
  }

  const options = (Array.isArray(body.prices) ? body.prices : [])
    .map((item) => {
      const departureDate = String(
        item.outbound_date || item.departure_date || item.date || "",
      );
      const returnDate = String(
        item.return_date || item.inbound_date || item.return_date_iso || "",
      );
      return {
        departureDate,
        returnDate,
        priceCny: Math.round(parsePrice(item.price)),
        dailyLow: Boolean(item.low_price),
      };
    })
    .filter(
      (item) =>
        /^\d{4}-\d{2}-\d{2}$/.test(item.departureDate) &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.returnDate) &&
        item.priceCny > 0,
    )
    .sort((a, b) => a.priceCny - b.priceCny)
    .slice(0, 90);

  const prices = options.map((item) => item.priceCny).sort((a, b) => a - b);
  const medianCny =
    prices.length === 0
      ? null
      : prices.length % 2 === 1
        ? prices[Math.floor(prices.length / 2)]
        : Math.round(
            (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2,
          );

  return {
    state: options.length > 0 ? "fresh" : "empty",
    error: null,
    snapshot: {
      destinationId: destination.id,
      tripLengthDays: length,
      rangeStart,
      rangeEnd,
      options,
      medianCny,
      fetchedAt: new Date().toISOString(),
      lastAttemptAt: new Date().toISOString(),
      source: "serpapi",
    },
  };
}

async function recordQuota(meta, automatic) {
  const normalized = normalizeQuota(meta);
  const next = {
    ...normalized,
    quotaMonth: currentMonth(),
    successfulRequests: normalized.successfulRequests + 1,
    automaticRequests:
      normalized.automaticRequests + (automatic ? 1 : 0),
    lastAutoRefreshAt: automatic
      ? new Date().toISOString()
      : normalized.lastAutoRefreshAt,
  };
  await writeJson(paths.meta, next);
  return next;
}

async function refreshOne(destination, tripLengthDays, automatic = false) {
  const meta = normalizeQuota(await readJson(paths.meta, defaults.meta));
  if (meta.successfulRequests >= 250) {
    throw httpError(429, "本月 250 次免费查询额度已经用完");
  }
  if (automatic && meta.automaticRequests >= 200) {
    throw httpError(429, "本月自动刷新额度已经用完，仍可手动刷新");
  }
  if (!serpApiKey) {
    const flights = await readJson(paths.flights, defaults.flights);
    const previous = flights.destinations[destination.id];
    const snapshot = {
      ...(previous || {}),
      destinationId: destination.id,
      tripLengthDays: Number(tripLengthDays) || 5,
      rangeStart: previous?.rangeStart || todayIso(1),
      rangeEnd: previous?.rangeEnd || todayIso(90),
      options: previous?.options || [],
      medianCny: previous?.medianCny || null,
      fetchedAt: previous?.fetchedAt || null,
      lastAttemptAt: new Date().toISOString(),
      source: "serpapi",
      state: "unconfigured",
      error: "还没有配置机票数据密钥",
      priceObservations: previous?.priceObservations || [],
      priceBaselines: previous?.priceBaselines || [],
    };
    return { snapshot, quota: publicMeta(meta).quota };
  }

  try {
    const result = await fetchFlightSnapshot(destination, tripLengthDays);
    return await writeWithLock(async () => {
      const flights = await readJson(paths.flights, defaults.flights);
      const previous = flights.destinations[destination.id];
      const previousObservations = Array.isArray(previous?.priceObservations)
        ? previous.priceObservations
        : [];
      const currentObservations = priceObservationsFromOptions(
        result.snapshot?.options || [],
        result.snapshot?.tripLengthDays || Number(tripLengthDays) || 5,
        result.snapshot?.fetchedAt || new Date().toISOString(),
      );
      const snapshot = {
        ...result.snapshot,
        error: result.error,
        state: result.state,
        priceObservations: [
          ...previousObservations,
          ...currentObservations,
        ],
        // Compare the newest fare with prior successful refreshes, not itself.
        priceBaselines: aggregatePriceBaselines(previousObservations),
        airportComparisons: Array.isArray(previous?.airportComparisons)
          ? previous.airportComparisons
          : [],
      };
      flights.destinations[destination.id] = snapshot;
      await writeJson(paths.flights, flights);
      const nextMeta = await recordQuota(meta, automatic);
      return { snapshot, quota: publicMeta(nextMeta).quota };
    });
  } catch (error) {
    const flights = await readJson(paths.flights, defaults.flights);
    const previous = flights.destinations[destination.id];
    const snapshot = {
      ...(previous || {}),
      destinationId: destination.id,
      tripLengthDays: Number(tripLengthDays) || 5,
      rangeStart: previous?.rangeStart || todayIso(1),
      rangeEnd: previous?.rangeEnd || todayIso(90),
      options: previous?.options || [],
      medianCny: previous?.medianCny || null,
      fetchedAt: previous?.fetchedAt || null,
      lastAttemptAt: new Date().toISOString(),
      source: "serpapi",
      state: "error",
      error: formatNetworkError(error),
      priceObservations: previous?.priceObservations || [],
      priceBaselines: previous?.priceBaselines || [],
    };
    await writeWithLock(async () => {
      flights.destinations[destination.id] = snapshot;
      await writeJson(paths.flights, flights);
    });
    throw httpError(
      responseStatus(error),
      snapshot.error,
      snapshot,
    );
  }
}

async function compareAirportsForDestination(destination, airports, tripLengthDays) {
  if (!serpApiKey) {
    throw httpError(400, "还没有配置机票数据密钥，无法实时比价多个机场");
  }
  const length = Math.max(1, Math.min(30, Math.round(tripLengthDays || destination.preferredDays[0] || 5)));
  const candidates = (Array.isArray(airports) ? airports : [])
    .filter((item) => item && /^[A-Z]{3}$/.test(String(item.code || "").trim().toUpperCase()))
    .slice(0, 4);
  if (candidates.length === 0) {
    throw httpError(400, "缺少可比价的候选机场代码");
  }

  const stateFlights = await readJson(paths.flights, defaults.flights);
  const existing = stateFlights.destinations[destination.id];
  const existingPrimaryLowest =
    existing?.options && existing.options.length > 0
      ? existing.options.reduce((min, opt) => (opt.priceCny < min.priceCny ? opt : min))
      : null;

  const comparisons = [];
  for (const candidate of candidates) {
    const code = String(candidate.code).trim().toUpperCase();
    const city = String(candidate.city || code).trim();
    const airportName = String(candidate.airportName || getAirportInfo(code)?.zhName || code).trim();
    const note = String(candidate.note || "").trim();

    if (
      code === destination.placeCode.toUpperCase() &&
      existingPrimaryLowest &&
      existing?.state === "fresh"
    ) {
      comparisons.push({
        code,
        city,
        airportName,
        priceCny: existingPrimaryLowest.priceCny,
        departureDate: existingPrimaryLowest.departureDate,
        returnDate: existingPrimaryLowest.returnDate,
        note,
        fetchedAt: existing.fetchedAt,
      });
      continue;
    }

    const meta = normalizeQuota(await readJson(paths.meta, defaults.meta));
    if (meta.successfulRequests >= 250) {
      comparisons.push({
        code,
        city,
        airportName,
        priceCny: null,
        departureDate: null,
        returnDate: null,
        note: "本月免费查询额度已满",
        fetchedAt: null,
      });
      continue;
    }

    try {
      const result = await fetchFlightSnapshot(destination, length, code);
      await recordQuota(meta, false);
      const lowest =
        result.snapshot?.options && result.snapshot.options.length > 0
          ? result.snapshot.options[0]
          : null;
      comparisons.push({
        code,
        city,
        airportName,
        priceCny: lowest ? lowest.priceCny : null,
        departureDate: lowest ? lowest.departureDate : null,
        returnDate: lowest ? lowest.returnDate : null,
        note,
        fetchedAt: result.snapshot?.fetchedAt || new Date().toISOString(),
      });
    } catch {
      comparisons.push({
        code,
        city,
        airportName,
        priceCny: null,
        departureDate: null,
        returnDate: null,
        note,
        fetchedAt: null,
      });
    }
  }

  comparisons.sort((a, b) => {
    if (a.priceCny != null && b.priceCny != null) return a.priceCny - b.priceCny;
    if (a.priceCny != null) return -1;
    if (b.priceCny != null) return 1;
    return 0;
  });

  let updatedSnapshot;
  await writeWithLock(async () => {
    const flights = await readJson(paths.flights, defaults.flights);
    const previous = flights.destinations[destination.id] || {
      destinationId: destination.id,
      tripLengthDays: length,
      rangeStart: todayIso(1),
      rangeEnd: todayIso(90),
      options: [],
      medianCny: null,
      fetchedAt: null,
      lastAttemptAt: new Date().toISOString(),
      source: "serpapi",
      state: "empty",
      error: null,
      priceObservations: [],
      priceBaselines: [],
    };
    updatedSnapshot = {
      ...previous,
      airportComparisons: comparisons,
    };
    flights.destinations[destination.id] = updatedSnapshot;
    await writeJson(paths.flights, flights);
  });

  const finalMeta = normalizeQuota(await readJson(paths.meta, defaults.meta));
  return {
    snapshot: refreshSnapshotState(updatedSnapshot),
    quota: publicMeta(finalMeta).quota,
  };
}

async function refreshMany(destinationIds, tripLengths, automatic) {
  const state = await getState();
  const selected = state.destinations.filter(
    (destination) =>
      isDestinationFlightMonitored(destination) &&
      (destinationIds.length === 0 || destinationIds.includes(destination.id)),
  );
  const results = [];
  const skipped = [];
  for (const destination of selected) {
    const meta = normalizeQuota(await readJson(paths.meta, defaults.meta));
    if (
      meta.successfulRequests >= 250 ||
      (automatic && meta.automaticRequests >= 200)
    ) {
      skipped.push(destination.id);
      continue;
    }
    try {
      const result = await refreshOne(
        destination,
        tripLengths[destination.id] ||
          destination.preferredDays[0] ||
          5,
        automatic,
      );
      results.push(result);
    } catch (error) {
      results.push({ snapshot: error.snapshot, error: error.message });
    }
  }
  return {
    results,
    skipped,
    meta: publicMeta(await readJson(paths.meta, defaults.meta)),
  };
}

function formatNetworkError(error) {
  if (error?.name === "TimeoutError") return "机票服务响应超时，已保留上次数据";
  return String(error?.message || "机票刷新失败，已保留上次数据").slice(0, 180);
}

function responseStatus(error) {
  return Number(error?.status) || 502;
}

function httpError(status, message, snapshot = undefined) {
  const error = new Error(message);
  error.status = status;
  error.snapshot = snapshot;
  return error;
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 1_000_000) throw httpError(413, "请求内容过大");
  }
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    throw httpError(400, "请求内容不是有效 JSON");
  }
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(value));
}

async function handleApi(request, response, url) {
  if (request.method === "GET" && url.pathname === "/api/state") {
    sendJson(response, 200, await getState());
    return true;
  }
  if (request.method === "GET" && url.pathname === "/api/places") {
    sendJson(response, 200, await searchPlaces(url.searchParams.get("q") || ""));
    return true;
  }
  if (request.method === "GET" && url.pathname === "/api/nearest-airport") {
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const placeName = String(url.searchParams.get("name") || "").trim();
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw httpError(400, "经纬度无效");
    }
    const airport = findNearestAirport(lat, lng);
    if (!airport) throw httpError(404, "未找到可用机场");
    sendJson(response, 200, {
      ...airport,
      arrivalPlan: buildArrivalRoutePlan(placeName, airport),
    });
    return true;
  }
  if (request.method === "POST" && url.pathname === "/api/destinations") {
    const body = await readBody(request);
    const destination = normalizeDestination(body);
    await writeWithLock(async () => {
      const wishlist = await readJson(paths.wishlist, defaults.wishlist);
      wishlist.destinations.push(destination);
      await writeJson(paths.wishlist, wishlist);
    });
    sendJson(response, 201, destination);
    return true;
  }
  const destinationMatch = url.pathname.match(/^\/api\/destinations\/([^/]+)$/);
  if (destinationMatch && ["PATCH", "DELETE"].includes(request.method)) {
    const id = decodeURIComponent(destinationMatch[1]);
    if (request.method === "DELETE") {
      await writeWithLock(async () => {
        const wishlist = await readJson(paths.wishlist, defaults.wishlist);
        wishlist.destinations = wishlist.destinations.filter(
          (destination) => destination.id !== id,
        );
        await writeJson(paths.wishlist, wishlist);
        const flights = await readJson(paths.flights, defaults.flights);
        delete flights.destinations[id];
        await writeJson(paths.flights, flights);
      });
      sendJson(response, 200, { ok: true });
      return true;
    }
    const body = await readBody(request);
    let updated;
    await writeWithLock(async () => {
      const wishlist = await readJson(paths.wishlist, defaults.wishlist);
      const index = wishlist.destinations.findIndex(
        (destination) => destination.id === id,
      );
      if (index < 0) throw httpError(404, "没有找到这个目的地");
      updated = normalizeDestination(
        { ...body, id },
        wishlist.destinations[index],
      );
      wishlist.destinations[index] = updated;
      await writeJson(paths.wishlist, wishlist);
    });
    sendJson(response, 200, updated);
    return true;
  }
  if (request.method === "POST" && url.pathname === "/api/flights/refresh") {
    const body = await readBody(request);
    const state = await getState();
    const destination = state.destinations.find(
      (item) => item.id === body.destinationId,
    );
    if (!destination) throw httpError(404, "没有找到这个目的地");
    if (!isDestinationFlightMonitored(destination)) {
      throw httpError(
        400,
        "这个目的地已标记为「暂不再去」，已停止机票监测。如需查询请先开启「再去一次」。",
      );
    }
    const result = await refreshOne(
      destination,
      body.tripLengthDays || destination.preferredDays[0] || 5,
      Boolean(body.automatic),
    );
    sendJson(response, 200, result);
    return true;
  }
  if (request.method === "POST" && url.pathname === "/api/flights/compare-airports") {
    const body = await readBody(request);
    const state = await getState();
    const destination = state.destinations.find(
      (item) => item.id === body.destinationId,
    );
    if (!destination) throw httpError(404, "没有找到这个目的地");
    const result = await compareAirportsForDestination(
      destination,
      body.airports,
      body.tripLengthDays,
    );
    sendJson(response, 200, result);
    return true;
  }
  if (request.method === "POST" && url.pathname === "/api/flights/refresh-all") {
    const body = await readBody(request);
    const result = await refreshMany(
      Array.isArray(body.destinationIds) ? body.destinationIds : [],
      body.tripLengths && typeof body.tripLengths === "object"
        ? body.tripLengths
        : {},
      Boolean(body.automatic),
    );
    sendJson(response, 200, result);
    return true;
  }
  return false;
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function serveStatic(response, pathname) {
  if (!existsSync(distDir)) {
    response.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("请先用 npm run build 构建页面。");
    return;
  }
  const requested = pathname === "/" ? "/index.html" : pathname;
  let filePath = path.resolve(distDir, `.${requested}`);
  if (!filePath.startsWith(distDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  if (!existsSync(filePath)) filePath = path.join(distDir, "index.html");
  response.writeHead(200, {
    "Content-Type":
      contentTypes[path.extname(filePath)] || "application/octet-stream",
  });
  createReadStream(filePath).pipe(response);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      const handled = await handleApi(request, response, url);
      if (!handled) sendJson(response, 404, { error: "接口不存在" });
      return;
    }
    serveStatic(response, url.pathname);
  } catch (error) {
    sendJson(response, responseStatus(error), {
      error: String(error?.message || "服务器开小差了"),
      ...(error?.snapshot ? { snapshot: error.snapshot } : {}),
    });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`未至本地服务：http://127.0.0.1:${port}`);
  if (!serpApiKey) {
    console.log("机票接口尚未配置，页面会显示真实的无数据状态。");
  }
});
