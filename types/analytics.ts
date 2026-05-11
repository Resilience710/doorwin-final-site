/** Analytics dashboard type definitions for Doorwin App */

// ─── Core Data Types ──────────────────────────────────────────────

export type Platform = 'ios' | 'android';
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'last7days'
  | 'last30days'
  | 'thisMonth'
  | 'lastMonth'
  | 'last3months'
  | 'last6months'
  | 'thisYear'
  | 'lastYear'
  | 'allTime';

export type UserRole = 'ADMIN' | 'EDITOR' | 'VIEWER';

export type NotificationType =
  | 'DOWNLOAD_SPIKE'
  | 'REVENUE_SPIKE'
  | 'RATING_DROP'
  | 'BAD_REVIEW'
  | 'MILESTONE'
  | 'ANOMALY';

// ─── Analytics Data (Unified) ─────────────────────────────────────

/**
 * Data provenance — which fields are sourced from real provider APIs
 * vs derived/estimated. Consumers can show a badge when a field is estimated.
 */
export interface DataProvenance {
  downloads: "real" | "empty";
  revenue: {
    totals: "real" | "empty";
    byCountry: "estimated-from-download-share" | "real" | "empty";
  };
  conversion: {
    totals: "real-apple-analytics" | "empty";
    dailyTrend: "real-apple-analytics" | "estimated-from-downloads" | "empty";
    trafficSources: "real-apple-analytics" | "industry-average-estimate" | "empty";
    byCountry: "estimated-from-overall-rate" | "empty";
    androidConversionRate: "estimated-1.8x-ios" | "real" | "empty";
  };
}

export interface AnalyticsData {
  downloads: DownloadMetrics;
  revenue: RevenueMetrics;
  reviews: ReviewMetrics;
  conversion: ConversionMetrics;
  growth: GrowthMetrics;
  _provenance?: DataProvenance;
  _dataFreshness?: DataFreshness;
}

// ─── Data Freshness ───────────────────────────────────────────────
// "How recent is the most recent data point?" — surfaced on the dashboard
// so users know whether the numbers reflect today, yesterday, or further back.
//
// Each source has its own pipeline lag:
//   - App Store Connect daily sales: ~2-day lag (Apple)
//   - Google Play earnings: monthly, released ~3-12 days after month-end
//   - Google Play estimated sales: daily within current month
//   - Google Play install CSV: monthly, released ~3-12 days after month-end
//   - Play Developer Reporting API installs: 1-2 day lag (when enabled)

export type RevenueSource =
  | "play-console-earnings"          // finalized monthly earnings (definitive)
  | "play-console-sales-estimate"    // current-month estimated sales
  | "app-store-sales-report"
  | "unavailable";

export type InstallsSource =
  | "play-reporting-api"             // Play Developer Reporting API (real-time)
  | "play-console-csv"               // monthly GCS CSV (lagged)
  | "app-store-sales-report"
  | "unavailable";

export interface FreshnessEntry {
  /** YYYY-MM-DD of the most recent day with data, or null if unavailable. */
  latestDate: string | null;
  /** Where the data came from. */
  source: RevenueSource | InstallsSource | "app-store-connect" | "play-console-csv" | "play-publisher-api" | "unavailable";
  /** Optional human-friendly note (e.g. "Mayıs earnings raporu henüz yayınlanmadı"). */
  note?: string;
}

export interface DataFreshness {
  ios: {
    downloads: FreshnessEntry;
    revenue: FreshnessEntry;
    reviews: FreshnessEntry;
  };
  android: {
    downloads: FreshnessEntry;
    revenue: FreshnessEntry;
    reviews: FreshnessEntry;
  };
  /** Most recent date across all sources — for the "Güncel veri" badge. */
  overallLatestDate: string | null;
}

// ─── Download Types ───────────────────────────────────────────────

export interface DownloadMetrics {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  androidAllTimeTotalOverride?: number;
  daily: DailyData[];
  byCountry: CountryData[];
  byPlatform: PlatformData;
  previousPeriod: {
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
}

export interface DailyData {
  date: string;
  ios: number;
  android: number;
  total: number;
}

export interface CountryData {
  country: string;
  countryCode: string;
  downloads: number;
  percentage: number;
}

export interface PlatformData {
  ios: number;
  android: number;
}

// ─── Revenue Types ────────────────────────────────────────────────

export interface RevenueMetrics {
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  daily: DailyRevenueData[];
  monthly: MonthlyRevenueData[];
  byCountry: CountryRevenueData[];
  bySource: RevenueSourceData[];
  currency: { usd: number; try: number };
  previousPeriod: {
    todayRevenue: number;
    monthlyRevenue: number;
  };
  arpu: number;
  monthlyGrowthRate: number;
}

export interface DailyRevenueData {
  date: string;
  revenue: number;
  ios: number;
  android: number;
}

export interface MonthlyRevenueData {
  month: string;
  revenue: number;
  ios: number;
  android: number;
}

export interface CountryRevenueData {
  country: string;
  countryCode: string;
  revenue: number;
  percentage: number;
}

export interface RevenueSourceData {
  source: string;
  revenue: number;
  percentage: number;
}

// ─── Review Types ─────────────────────────────────────────────────

export interface ReviewMetrics {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>;
  recentReviews: Review[];
  ratingTrend: DailyRatingData[];
  previousPeriod: {
    averageRating: number;
  };
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  platform: Platform;
  country: string;
  sentiment: Sentiment;
  replied: boolean;
}

export interface DailyRatingData {
  date: string;
  averageRating: number;
  count: number;
}

// ─── Conversion Types ─────────────────────────────────────────────

export interface ConversionMetrics {
  storeViews: number;
  productPageViews: number;
  downloads: number;
  conversionRate: number;
  conversionTrend: DailyConversionData[];
  trafficSources: TrafficSource[];
  byCountry: CountryConversionData[];
  byPlatform: {
    ios: { conversionRate: number; storeViews: number; downloads: number };
    android: { conversionRate: number; storeViews: number; downloads: number };
  };
}

export interface DailyConversionData {
  date: string;
  storeViews: number;
  productPageViews: number;
  downloads: number;
  conversionRate: number;
}

export interface TrafficSource {
  source: string;
  count: number;
  percentage: number;
}

export interface CountryConversionData {
  country: string;
  countryCode: string;
  conversionRate: number;
  storeViews: number;
  downloads: number;
}

// ─── Growth Types ─────────────────────────────────────────────────

export interface GrowthMetrics {
  cumulativeDownloads: CumulativeData[];
  weekOverWeek: number;
  monthOverMonth: number;
  milestones: Milestone[];
  projection: ProjectionData[];
  weeklyGrowthTrend: WeeklyGrowthData[];
  monthlyGrowthTrend: MonthlyGrowthData[];
}

export interface CumulativeData {
  date: string;
  total: number;
  ios: number;
  android: number;
}

export interface Milestone {
  value: number;
  label: string;
  date: string;
  achieved: boolean;
}

export interface ProjectionData {
  date: string;
  projected: number;
  lower: number;
  upper: number;
}

export interface WeeklyGrowthData {
  week: string;
  growthRate: number;
  downloads: number;
}

export interface MonthlyGrowthData {
  month: string;
  growthRate: number;
  downloads: number;
}

// ─── Notification Types ───────────────────────────────────────────

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreference {
  id: string;
  type: NotificationType;
  enabled: boolean;
  threshold: number | null;
}

// ─── User Types ───────────────────────────────────────────────────

export interface DashboardUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  lastLogin: string | null;
  isActive: boolean;
  createdAt: string;
}

// ─── Filter Types ─────────────────────────────────────────────────

export interface FilterState {
  dateRange: {
    preset: DatePreset;
    startDate: string | null;
    endDate: string | null;
  };
  platform: 'all' | Platform;
  countries: string[];
  comparison: boolean;
}

// ─── API Response Types ───────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  cached?: boolean;
  lastUpdated?: string;
}

// ─── KPI Card Types ───────────────────────────────────────────────

export interface KPICardData {
  id: string;
  title: string;
  value: number | string;
  formattedValue: string;
  change: number;
  changeLabel: string;
  sparklineData: number[];
  platform?: 'ios' | 'android' | 'combined';
  prefix?: string;
  suffix?: string;
}
