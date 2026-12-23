export type DestinationStatus = "wishlist" | "planned" | "visited";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GuideLink {
  id: string;
  title: string;
  url: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ItineraryDay {
  id: string;
  day: number;
  title: string;
  note: string;
}

export interface TransitConnection {
  targetId: string;
  mode: string;
  duration: string;
  note: string;
}

export interface TravelGuide {
  markdown: string;
  links: GuideLink[];
  checklist: ChecklistItem[];
  itinerary: ItineraryDay[];
}

export interface Destination {
  id: string;
  name: string;
  englishName: string;
  countryCode: string;
  placeCode: string;
  airportName?: string;
  airportNote?: string;
  coordinates: Coordinates;
  originAirports: string[];
  budgetCny: number | null;
  preferredDays: number[];
  recommendedMonths: number[];
  seasonNote: string;
  status: DestinationStatus;
  revisit?: boolean;
  connections?: TransitConnection[];
  guide: TravelGuide;
  createdAt: string;
  updatedAt: string;
}

export interface FlightOption {
  departureDate: string;
  returnDate: string;
  priceCny: number;
  dailyLow: boolean;
}

export interface PriceBaseline {
  month: number;
  tripLengthDays: number;
  averageCny: number;
  sampleCount: number;
  lastObservedAt: string;
}

export interface PriceObservation {
  priceCny: number;
  departureDate: string;
  returnDate: string;
  month: number;
  tripLengthDays: number;
  observedAt: string;
}

export type FlightState =
  | "fresh"
  | "stale"
  | "empty"
  | "error"
  | "unconfigured";

export interface AirportPriceComparison {
  code: string;
  city: string;
  airportName: string;
  priceCny: number | null;
  departureDate: string | null;
  returnDate: string | null;
  note?: string;
  fetchedAt?: string | null;
}

export interface FlightSnapshot {
  destinationId: string;
  tripLengthDays: number;
  rangeStart: string;
  rangeEnd: string;
  options: FlightOption[];
  medianCny: number | null;
  fetchedAt: string | null;
  lastAttemptAt: string | null;
  source: "serpapi";
  state: FlightState;
  error: string | null;
  priceObservations?: PriceObservation[];
  priceBaselines?: PriceBaseline[];
  airportComparisons?: AirportPriceComparison[];
}

export interface QuotaInfo {
  monthlyLimit: number;
  autoLimit: number;
  usedThisMonth: number;
  remainingThisMonth: number;
}

export interface ApiMeta {
  serpApiConfigured: boolean;
  serverTime: string;
  quota: QuotaInfo;
}

export interface ApiState {
  destinations: Destination[];
  flights: Record<string, FlightSnapshot>;
  meta: ApiMeta;
}

export interface PlaceResult {
  code: string;
  name: string;
  englishName: string;
  countryCode: string;
  countryName?: string;
  coordinates: Coordinates;
  type: "city" | "airport";
  airportName?: string;
  airportNote?: string;
  airportDistanceKm?: number;
  airportMatched?: boolean;
}

export interface NearestAirportResult {
  code: string;
  zhName: string;
  enName: string;
  countryCode: string;
  countryZh: string;
  lat: number;
  lng: number;
  distanceKm: number;
  arrivalPlan?: string;
}

export interface DestinationDraft {
  name: string;
  englishName: string;
  countryCode: string;
  placeCode: string;
  airportName?: string;
  airportNote?: string;
  coordinates: Coordinates;
  originAirports: string[];
  budgetCny: number | null;
  preferredDays: number[];
  recommendedMonths: number[];
  seasonNote: string;
  status: DestinationStatus;
  revisit: boolean;
  connections: TransitConnection[];
}

export interface TravelFilters {
  windowDays: number;
  customStart: string;
  customEnd: string;
  maxTripDays: number | null;
  seasonOnly: boolean;
}
