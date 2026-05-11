# Doorwin App Analytics Dashboard — Full Implementation Prompt

> Bu prompt, mevcut Doorwin Next.js projesine entegre edilecek kapsamlı bir App Analytics Dashboard'un tüm detaylarını içerir. Hiçbir detay atlanmamalıdır.

---

## PROJE BAĞLAMI (CONTEXT)

Mevcut bir Next.js 14 projesi var: `/DoorwinProject/Final_Site/`

**Mevcut tech stack:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS 3 (custom theme: orange `#FF6B2C`, navy `#0D1B2A`, blue `#3A86FF`, teal `#00C9A7`, cream `#FFF8F2`)
- Font: Inter + Space Grotesk
- next-intl (i18n: EN/TR)
- Mevcut admin paneli: `/app/admin/` (basit username/password auth var)
- Mevcut API route: `/app/api/admin/auth/route.ts`

**Proje yapısı:**
```
Final_Site/
├── app/
│   ├── [locale]/       # i18n pages
│   ├── admin/          # Mevcut admin panel (page.tsx + layout.tsx)
│   ├── api/admin/      # Mevcut auth route
│   ├── globals.css
│   └── sitemap.ts
├── components/
│   ├── admin/AdminPanel.tsx
│   ├── growth/         # Analytics, newsletter, tracking components
│   └── ...
├── tailwind.config.ts  # Custom design tokens tanımlı
├── package.json
└── next.config.mjs
```

---

## GÖREV (TASK)

Mevcut Next.js projesinin içine, `/app/admin/dashboard/` route'u altında tam kapsamlı bir **App Analytics Dashboard** oluştur. Dashboard, App Store Connect API ve Google Play Console API verilerini tek bir panelde birleştirerek gösterecek. Opsiyonel olarak Firebase Analytics ve RevenueCat entegrasyonu da desteklenmeli.

---

## 1. API ENTEGRASYONLARI

### 1.1 App Store Connect API
- **Auth:** JWT token oluşturma (Issuer ID, Key ID, Private Key `.p8` dosyası ile)
- **Endpoints:**
  - `/v1/salesReports` — Satış ve indirme verileri (günlük, haftalık, aylık, yıllık)
  - `/v1/apps/{id}/customerReviews` — Kullanıcı yorumları ve ratingler
  - `/v1/apps/{id}/appStoreVersions` — Versiyon bilgisi
  - `/v1/analyticsReportRequests` — Store görüntülenme, conversion rate, trafik kaynakları (Analytics Reports API)
- **Çekilecek veriler:** Toplam indirme, günlük/haftalık/aylık indirme, ülke bazlı indirme, gelir (proceeds), yorum ve rating verileri, store page views, conversion rate
- Dosya: `lib/api/appStoreConnect.ts`

### 1.2 Google Play Console API (Google Play Developer Reporting API)
- **Auth:** Google Cloud Service Account (JSON key file) ile OAuth2
- **Endpoints:**
  - `androidpublisher/v3` — Subscriptions, in-app purchases, reviews
  - Google Play Developer Reporting API — `stats`, `anomalies`, `metrics`
  - Google Cloud Storage — Bulk CSV export raporları (indirme, gelir, crash, rating)
- **Çekilecek veriler:** Toplam indirme, günlük/haftalık/aylık indirme, ülke bazlı indirme, gelir verileri, yorum ve rating, store listing visitors, conversion rate
- Dosya: `lib/api/googlePlayConsole.ts`

### 1.3 Firebase Analytics (Opsiyonel)
- **Auth:** Firebase Admin SDK (service account)
- **Veriler:** DAU/MAU (Daily/Monthly Active Users), retention rate, session duration, screen views, user demographics
- Dosya: `lib/api/firebaseAnalytics.ts`

### 1.4 RevenueCat (Opsiyonel)
- **Auth:** RevenueCat REST API secret key
- **Endpoints:** `/v1/subscribers`, `/v1/overview`
- **Veriler:** MRR (Monthly Recurring Revenue), active subscriptions, churn rate, trial conversions, revenue per subscriber
- Dosya: `lib/api/revenueCat.ts`

### 1.5 Unified Data Layer
- Tüm API'lerden gelen verileri normalize eden ortak bir data layer oluştur
- Dosya: `lib/api/unifiedAnalytics.ts`
- Tip tanımları: `types/analytics.ts`
- Her API response'u ortak `AnalyticsData` interface'ine dönüştürülmeli
- Cache mekanizması: API çağrılarını minimize etmek için server-side cache (node-cache veya Redis opsiyonel)
- Rate limiting koruması: Her API için retry logic ve rate limit handling

---

## 2. DASHBOARD METRİKLERİ VE SAYFALAR

### 2.1 Ana Dashboard Sayfası (`/admin/dashboard`)
Tek bakışta tüm kritik metrikleri gösteren overview sayfası:

**KPI Kartları (üst kısım — grid layout):**
1. **Toplam İndirme** — Tüm zamanların toplam indirme sayısı (iOS + Android ayrı + toplam)
2. **Bugünün İndirmeleri** — Bugünkü indirme sayısı, dünle karşılaştırma yüzdesi (↑↓)
3. **Bu Haftanın İndirmeleri** — Haftalık toplam, geçen haftayla karşılaştırma
4. **Bu Ayın İndirmeleri** — Aylık toplam, geçen ayla karşılaştırma
5. **Günlük Gelir** — Bugünkü kazanç (USD + TRY), dünle karşılaştırma
6. **Aylık Gelir** — Bu ayın toplam kazancı, geçen ayla karşılaştırma
7. **Toplam Kazanç** — Yayın tarihinden itibaren toplam gelir
8. **Ortalama Rating** — Güncel ortalama puan (iOS + Android ayrı ayrı)
9. **Toplam Yorum Sayısı** — Toplam review adedi
10. **Conversion Rate** — Store görüntülenme → indirme oranı

**Her KPI kartında:**
- Büyük rakam (ana metrik)
- Önceki dönemle karşılaştırma yüzdesi (yeşil ↑ / kırmızı ↓)
- Mini sparkline grafik (son 7 gün trendi)
- Platform ikonu (Apple / Android / Combined)

### 2.2 İndirme Analizi Sayfası (`/admin/dashboard/downloads`)
- **Line chart:** Günlük indirme sayısı (son 30/60/90 gün, 6 ay, 1 yıl, tüm zamanlar)
- **Stacked bar chart:** iOS vs Android günlük karşılaştırma
- **Growth trend line:** Kümülatif indirme büyüme grafiği (yayın tarihinden itibaren)
- **Tablo:** Günlük indirme verileri listesi (tarih, iOS, Android, toplam, değişim %)
- **En çok indirme gelen ülkeler:** Top 20 ülke bar chart + tablo
- **Dünya haritası:** Ülke bazlı indirme yoğunluk haritası (choropleth map)

### 2.3 Gelir Analizi Sayfası (`/admin/dashboard/revenue`)
- **Line chart:** Günlük gelir trendi
- **Bar chart:** Aylık gelir karşılaştırma (son 12 ay)
- **Stacked area chart:** Gelir kaynakları breakdown (in-app purchase, subscription, paid app)
- **Ülke bazlı gelir dağılımı:** Pie chart + tablo (ülke, gelir, yüzde)
- **Dünya haritası:** Ülke bazlı gelir yoğunluk haritası
- **KPI:** Toplam kazanç, ARPU (Average Revenue Per User), aylık büyüme oranı
- **Kür (currency):** USD ve TRY gösterimi (döviz kuru entegrasyonu)

### 2.4 Yorumlar ve Rating Sayfası (`/admin/dashboard/reviews`)
- **Ortalama rating trend:** Line chart ile zaman içinde rating değişimi
- **Rating dağılımı:** Horizontal bar chart (1★ - 5★ dağılımı, sayı + yüzde)
- **Son yorumlar listesi:** 
  - Kullanıcı adı, yıldız puanı, yorum metni, tarih, platform (iOS/Android), ülke
  - Yorumu yanıtlama butonu (API üzerinden reply)
  - Sentiment göstergesi (pozitif/nötr/negatif — basit keyword analizi)
- **Filtreleme:** Yıldız sayısına göre, platforma göre, tarihe göre, ülkeye göre
- **Yorum istatistikleri:** Günlük yeni yorum sayısı, ortalama rating trendi

### 2.5 Conversion & Trafik Sayfası (`/admin/dashboard/conversion`)
- **Funnel chart:** Store page view → Product page view → Download (conversion funnel)
- **Conversion rate trend:** Line chart (zaman içinde conversion oranı değişimi)
- **Trafik kaynakları:** Pie chart + tablo (organic search, web referral, app referral, browse, diğer)
- **Platform karşılaştırma:** iOS vs Android conversion rates
- **Ülke bazlı conversion:** Hangi ülkelerde conversion daha yüksek

### 2.6 Büyüme (Growth) Sayfası (`/admin/dashboard/growth`)
- **Kümülatif indirme büyüme grafiği** (yayın gününden bugüne)
- **Week-over-week büyüme oranı** line chart
- **Month-over-month büyüme oranı** line chart
- **Milestone markers:** 1K, 5K, 10K, 50K, 100K indirme noktaları grafikte işaretli
- **Büyüme projeksiyonu:** Mevcut trende göre basit lineer/exponential projeksiyon çizgisi
- **Cohort analizi:** (Firebase varsa) Haftalık cohort retention tablosu

---

## 3. FİLTRELEME SİSTEMİ

Dashboard'un her sayfasında çalışan global filtre bar'ı:

### 3.1 Tarih Filtresi
- **Preset'ler:** Bugün, Dün, Son 7 gün, Son 30 gün, Bu ay, Geçen ay, Son 3 ay, Son 6 ay, Bu yıl, Geçen yıl, Tüm zamanlar
- **Custom date range:** DatePicker ile başlangıç ve bitiş tarihi seçimi
- **Comparison toggle:** Seçilen dönem vs önceki eşit dönem karşılaştırma (örn: bu ay vs geçen ay)
- Komponent: `components/dashboard/filters/DateRangeFilter.tsx`

### 3.2 Platform Filtresi
- **Seçenekler:** Tümü, iOS, Android
- Toggle buton veya dropdown
- Komponent: `components/dashboard/filters/PlatformFilter.tsx`

### 3.3 Ülke Filtresi
- Searchable dropdown ile ülke seçimi
- Çoklu ülke seçimi desteği
- "Top 10 ülke" quick select
- Komponent: `components/dashboard/filters/CountryFilter.tsx`

### 3.4 Filter Context
- Tüm filtreleri yöneten global React Context
- URL query params ile sync (filtreleri paylaşılabilir URL yapma)
- Dosya: `components/dashboard/filters/FilterContext.tsx`

---

## 4. GRAFİKLER VE GÖRSELLEŞTİRME

### 4.1 Grafik Kütüphanesi
- **Recharts** kullan (zaten React ekosisteminde, lightweight)
- Alternatif olarak Chart.js (react-chartjs-2) de kabul edilebilir
- Grafiklerin hepsi responsive olmalı

### 4.2 Grafik Tipleri
- **Line Chart:** İndirme trendi, gelir trendi, rating trendi, conversion trend, growth trend
- **Bar Chart:** Ülke karşılaştırma, aylık gelir, rating dağılımı, iOS vs Android
- **Stacked Bar/Area:** Platform karşılaştırma, gelir kaynakları breakdown
- **Pie / Donut Chart:** Ülke dağılımı, trafik kaynakları, platform payı
- **Sparkline:** KPI kartlarındaki mini trend grafikleri
- **Funnel Chart:** Conversion funnel görselleştirme
- **Choropleth Map:** Dünya haritası üzerinde ülke bazlı veri gösterimi
  - Kütüphane: `react-simple-maps` veya `d3-geo`
  - Tıklanabilir ülkeler (ülkeye tıkla → o ülkenin detay verileri)

### 4.3 Grafik Özellikleri
- Tooltip: Hover'da detaylı veri gösterimi
- Legend: Açıklama kutusu
- Zoom: Tarih aralığı grafiklerinde zoom in/out
- Export: Her grafik ayrı ayrı PNG olarak export edilebilmeli
- Loading state: Skeleton loader animasyonu
- Empty state: Veri yoksa anlamlı mesaj

---

## 5. CSV / EXCEL EXPORT

### 5.1 Export Özellikleri
- Dashboard'un her sayfasında "Export" butonu
- **Formatlar:** CSV ve Excel (.xlsx)
- Kütüphane: `xlsx` (SheetJS) paketi
- Dosya: `lib/export/exportData.ts`

### 5.2 Export İçerikleri
- Seçili tarih aralığı ve filtrelere göre veri export
- Tüm indirme verilerini export
- Tüm gelir verilerini export
- Tüm yorum verilerini export
- Toplu tüm verileri tek dosyada export (multi-sheet Excel)
- Export edilen dosyalarda tarih, platform, ülke bilgileri kolon olarak yer almalı

### 5.3 Export API Route
- `/api/admin/dashboard/export/route.ts` — Server-side export generation
- Büyük veri setleri için streaming response

---

## 6. BİLDİRİM SİSTEMİ (NOTIFICATIONS)

### 6.1 Dashboard İçi Bildirimler
- Sağ üst köşede bildirim zili ikonu
- Okunmamış bildirim sayısı badge'i
- Bildirim dropdown listesi
- Komponent: `components/dashboard/NotificationCenter.tsx`

### 6.2 Otomatik Bildirim Kuralları
- **Günlük satış artışı uyarısı:** Günlük indirme veya gelir, önceki güne göre %X artarsa bildirim
- **Rating düşüşü uyarısı:** Ortalama rating belirli bir eşiğin altına düşerse
- **Yeni kötü yorum:** 1-2 yıldız yorum geldiğinde
- **Milestone bildirimi:** Toplam indirme belirli sayılara ulaştığında (1K, 5K, 10K vb.)
- **Anormal değişim:** Beklenmedik düşüş veya artış tespit edildiğinde

### 6.3 Bildirim Ayarları
- Kullanıcının hangi bildirimleri almak istediğini seçebildiği ayar sayfası
- Eşik değerlerini özelleştirme (örn: %20 artışta bildir)
- Dosya: `components/dashboard/NotificationSettings.tsx`

### 6.4 E-posta Bildirimleri (Opsiyonel)
- Günlük/haftalık özet e-postası
- Kritik uyarılarda anlık e-posta
- Kütüphane: Resend veya Nodemailer
- Dosya: `lib/notifications/emailNotifier.ts`

---

## 7. KULLANICI YÖNETİMİ VE AUTH

### 7.1 Auth Sistemi Geliştirme
- Mevcut basit username/password yerine **NextAuth.js** (next-auth) entegrasyonu
- Session-based auth veya JWT
- Dosya: `app/api/auth/[...nextauth]/route.ts` ve `lib/auth.ts`

### 7.2 Kullanıcı Rolleri
- **Admin:** Tam erişim (tüm veriler, ayarlar, kullanıcı yönetimi)
- **Viewer:** Sadece dashboard görüntüleme (export ve ayar değişikliği yok)
- **Editor:** Dashboard görüntüleme + export + yorum yanıtlama
- Middleware ile role-based access control
- Dosya: `middleware.ts` (güncelle) ve `lib/auth/roles.ts`

### 7.3 Kullanıcı Yönetim Sayfası (`/admin/dashboard/settings/users`)
- Kullanıcı listesi (ad, e-posta, rol, son giriş tarihi)
- Yeni kullanıcı ekleme formu
- Kullanıcı rolünü değiştirme
- Kullanıcı silme (soft delete)
- Davet linki ile yeni kullanıcı ekleme

### 7.4 Veritabanı
- Kullanıcı verileri ve bildirim ayarları için **SQLite** (basit) veya **Supabase/Firebase** (ölçeklenebilir)
- Prisma ORM ile veritabanı yönetimi
- Schema: `prisma/schema.prisma`
- Tablo: `User`, `NotificationPreference`, `DashboardCache`

---

## 8. ARAYÜZ TASARIMI (UI/UX)

### 8.1 Genel Tasarım İlkeleri
- **Sade ve hızlı** arayüz — minimal, data-focused
- Mevcut Doorwin color scheme'ini kullan (orange, navy, blue, teal, cream)
- Dark mode desteği (mevcut `darkMode: "class"` ayarı var)
- Fully responsive: Desktop, tablet, mobile
- Font: Inter (body) + Space Grotesk (headings/numbers)

### 8.2 Dashboard Layout
```
┌──────────────────────────────────────────────┐
│  Sidebar (sol)  │  Main Content (sağ)         │
│                 │                              │
│  Logo           │  Top Bar                     │
│  Navigation     │  ┌─ Filters ───────────────┐│
│  - Overview     │  │ Date | Platform | Country││
│  - Downloads    │  └─────────────────────────┘│
│  - Revenue      │                              │
│  - Reviews      │  ┌─ KPI Cards ─────────────┐│
│  - Conversion   │  │ [DL] [Rev] [Rate] [...]  ││
│  - Growth       │  └─────────────────────────┘│
│                 │                              │
│  Settings       │  ┌─ Charts ────────────────┐│
│  Notifications  │  │                          ││
│  Users          │  │  [Main Chart Area]       ││
│                 │  │                          ││
│  User Avatar    │  └─────────────────────────┘│
│  Logout         │                              │
│                 │  ┌─ Tables / Details ───────┐│
│                 │  │                          ││
│                 │  └─────────────────────────┘│
└──────────────────────────────────────────────┘
```

### 8.3 Sidebar Navigation
- Collapsible sidebar (mobile'da hamburger menu)
- Active page highlight
- Icon + text navigation items
- Alt kısımda: ayarlar, bildirim, kullanıcı profili
- Komponent: `components/dashboard/Sidebar.tsx`

### 8.4 Top Bar
- Breadcrumb navigation
- Global filter bar
- Bildirim zili + badge
- Kullanıcı avatar + dropdown (profil, ayarlar, çıkış)
- "Son güncelleme: X dakika önce" göstergesi
- Manuel "Refresh" butonu
- Komponent: `components/dashboard/TopBar.tsx`

### 8.5 Loading & Error States
- **Skeleton loaders:** Veriler yüklenirken her kart ve grafik için iskelet animasyonu
- **Error boundary:** API hatalarında graceful error mesajları
- **Empty state:** Veri yoksa ilustrasyon + açıklama mesajı
- **Stale data indicator:** Veriler eski ise uyarı banner'ı

### 8.6 Animasyonlar
- Sayfa geçişlerinde fade-in
- Sayılar yüklenirken count-up animasyonu
- Grafiklerde smooth transitions
- Framer Motion kullan (opsiyonel, Tailwind transitions de yeterli)

---

## 9. DOSYA YAPISI (Oluşturulacak)

```
Final_Site/
├── app/
│   ├── admin/
│   │   └── dashboard/
│   │       ├── layout.tsx              # Dashboard layout (sidebar + topbar)
│   │       ├── page.tsx                # Overview / Ana dashboard sayfası
│   │       ├── downloads/
│   │       │   └── page.tsx            # İndirme analizi sayfası
│   │       ├── revenue/
│   │       │   └── page.tsx            # Gelir analizi sayfası
│   │       ├── reviews/
│   │       │   └── page.tsx            # Yorumlar ve rating sayfası
│   │       ├── conversion/
│   │       │   └── page.tsx            # Conversion ve trafik sayfası
│   │       ├── growth/
│   │       │   └── page.tsx            # Büyüme analizi sayfası
│   │       └── settings/
│   │           ├── page.tsx            # Genel ayarlar
│   │           ├── notifications/
│   │           │   └── page.tsx        # Bildirim ayarları
│   │           └── users/
│   │               └── page.tsx        # Kullanıcı yönetimi
│   └── api/
│       └── admin/
│           └── dashboard/
│               ├── analytics/
│               │   └── route.ts        # Unified analytics data endpoint
│               ├── downloads/
│               │   └── route.ts        # İndirme verileri endpoint
│               ├── revenue/
│               │   └── route.ts        # Gelir verileri endpoint
│               ├── reviews/
│               │   └── route.ts        # Yorum verileri endpoint
│               ├── conversion/
│               │   └── route.ts        # Conversion verileri endpoint
│               ├── export/
│               │   └── route.ts        # CSV/Excel export endpoint
│               ├── notifications/
│               │   └── route.ts        # Bildirim CRUD endpoint
│               └── users/
│                   └── route.ts        # Kullanıcı yönetimi endpoint
├── components/
│   └── dashboard/
│       ├── Sidebar.tsx                 # Sidebar navigation
│       ├── TopBar.tsx                  # Üst bar (filters, notifications, user)
│       ├── KPICard.tsx                 # Tek KPI kart komponenti
│       ├── KPIGrid.tsx                 # KPI kartları grid layout
│       ├── SparklineChart.tsx          # Mini sparkline chart
│       ├── NotificationCenter.tsx      # Bildirim merkezi
│       ├── NotificationSettings.tsx    # Bildirim ayarları
│       ├── ExportButton.tsx            # Export butonu + dropdown
│       ├── SkeletonLoader.tsx          # Skeleton loading states
│       ├── EmptyState.tsx              # Veri yoksa gösterilen state
│       ├── filters/
│       │   ├── FilterBar.tsx           # Tüm filtreleri barındıran bar
│       │   ├── FilterContext.tsx        # Global filter state context
│       │   ├── DateRangeFilter.tsx      # Tarih aralığı picker
│       │   ├── PlatformFilter.tsx       # iOS/Android toggle
│       │   └── CountryFilter.tsx        # Ülke seçim dropdown
│       ├── charts/
│       │   ├── DownloadChart.tsx        # İndirme line/bar chart
│       │   ├── RevenueChart.tsx         # Gelir line/area chart
│       │   ├── CountryMap.tsx           # Dünya haritası (choropleth)
│       │   ├── RatingDistribution.tsx   # Rating bar chart
│       │   ├── ConversionFunnel.tsx     # Funnel chart
│       │   ├── GrowthTrend.tsx          # Kümülatif büyüme chart
│       │   ├── PlatformComparison.tsx   # iOS vs Android chart
│       │   └── TrafficSources.tsx       # Trafik kaynakları pie chart
│       └── tables/
│           ├── DownloadTable.tsx        # İndirme verileri tablosu
│           ├── RevenueTable.tsx         # Gelir verileri tablosu
│           ├── ReviewList.tsx           # Yorum listesi
│           ├── CountryTable.tsx         # Ülke bazlı veri tablosu
│           └── UserTable.tsx            # Kullanıcı yönetimi tablosu
├── lib/
│   ├── api/
│   │   ├── appStoreConnect.ts          # App Store Connect API client
│   │   ├── googlePlayConsole.ts        # Google Play Console API client
│   │   ├── firebaseAnalytics.ts        # Firebase Analytics client (opsiyonel)
│   │   ├── revenueCat.ts               # RevenueCat client (opsiyonel)
│   │   └── unifiedAnalytics.ts         # Unified data layer
│   ├── auth/
│   │   ├── auth.ts                     # NextAuth config
│   │   └── roles.ts                    # Role definitions ve helpers
│   ├── cache/
│   │   └── analyticsCache.ts           # Server-side cache layer
│   ├── export/
│   │   └── exportData.ts              # CSV/Excel export utils
│   └── notifications/
│       ├── notificationEngine.ts       # Bildirim kuralları motoru
│       └── emailNotifier.ts            # E-posta bildirim (opsiyonel)
├── types/
│   └── analytics.ts                    # Tüm analytics TypeScript tipleri
├── prisma/
│   └── schema.prisma                   # Veritabanı şeması
└── .env.local                          # API keys ve secrets (template)
```

---

## 10. TEKNİK GEREKSİNİMLER

### 10.1 Yeni Paketler (package.json'a eklenecek)
```json
{
  "dependencies": {
    "next-auth": "^4.24.x",
    "@prisma/client": "^5.x",
    "recharts": "^2.x",
    "react-simple-maps": "^3.x",
    "xlsx": "^0.18.x",
    "jsonwebtoken": "^9.x",
    "googleapis": "^140.x",
    "date-fns": "^3.x",
    "react-datepicker": "^6.x",
    "node-cache": "^5.x",
    "resend": "^3.x",
    "lucide-react": "^0.x",
    "framer-motion": "^11.x",
    "react-hot-toast": "^2.x"
  },
  "devDependencies": {
    "prisma": "^5.x"
  }
}
```

### 10.2 Environment Variables (.env.local template)
```env
# App Store Connect
APPSTORE_ISSUER_ID=your_issuer_id
APPSTORE_KEY_ID=your_key_id
APPSTORE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
APPSTORE_APP_ID=your_app_id
APPSTORE_VENDOR_NUMBER=your_vendor_number

# Google Play Console
GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
GOOGLE_PLAY_PACKAGE_NAME=com.doorwin.app
GOOGLE_CLOUD_STORAGE_BUCKET=your_bucket_name

# Firebase (Opsiyonel)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"

# RevenueCat (Opsiyonel)
REVENUECAT_API_KEY=your_api_key

# NextAuth
NEXTAUTH_SECRET=generate_a_random_secret
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=file:./dev.db

# Email (Opsiyonel)
RESEND_API_KEY=your_resend_api_key
NOTIFICATION_EMAIL_FROM=analytics@doorwin.app
NOTIFICATION_EMAIL_TO=ozgeozcanuyanik@gmail.com
```

### 10.3 Veritabanı Şeması (Prisma)
```prisma
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  name              String?
  password          String
  role              Role      @default(VIEWER)
  lastLogin         DateTime?
  isActive          Boolean   @default(true)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  notifications     NotificationPreference[]
}

model NotificationPreference {
  id                String   @id @default(cuid())
  userId            String
  user              User     @relation(fields: [userId], references: [id])
  type              NotificationType
  enabled           Boolean  @default(true)
  threshold         Float?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

model Notification {
  id                String   @id @default(cuid())
  type              NotificationType
  title             String
  message           String
  isRead            Boolean  @default(false)
  createdAt         DateTime @default(now())
}

model AnalyticsCache {
  id                String   @id @default(cuid())
  key               String   @unique
  data              String
  expiresAt         DateTime
  createdAt         DateTime @default(now())
}

enum Role {
  ADMIN
  EDITOR
  VIEWER
}

enum NotificationType {
  DOWNLOAD_SPIKE
  REVENUE_SPIKE
  RATING_DROP
  BAD_REVIEW
  MILESTONE
  ANOMALY
}
```

### 10.4 TypeScript Tipleri (`types/analytics.ts`)
```typescript
export interface AnalyticsData {
  downloads: DownloadMetrics;
  revenue: RevenueMetrics;
  reviews: ReviewMetrics;
  conversion: ConversionMetrics;
  growth: GrowthMetrics;
}

export interface DownloadMetrics {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  daily: DailyData[];
  byCountry: CountryData[];
  byPlatform: PlatformData;
}

export interface RevenueMetrics {
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  daily: DailyRevenueData[];
  byCountry: CountryRevenueData[];
  bySource: RevenueSourceData[];
  currency: { usd: number; try: number };
}

export interface ReviewMetrics {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [star: number]: number };
  recentReviews: Review[];
  ratingTrend: DailyRatingData[];
}

export interface ConversionMetrics {
  storeViews: number;
  productPageViews: number;
  downloads: number;
  conversionRate: number;
  conversionTrend: DailyConversionData[];
  trafficSources: TrafficSource[];
  byCountry: CountryConversionData[];
}

export interface GrowthMetrics {
  cumulativeDownloads: CumulativeData[];
  weekOverWeek: number;
  monthOverMonth: number;
  milestones: Milestone[];
  projection: ProjectionData[];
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

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  platform: 'ios' | 'android';
  country: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  replied: boolean;
}

export interface TrafficSource {
  source: string;
  count: number;
  percentage: number;
}

export interface Milestone {
  value: number;
  label: string;
  date: string;
  achieved: boolean;
}

// ... diğer tipler benzer şekilde
```

---

## 11. PERFORMANS VE GÜVENLİK

### 11.1 Performans
- API verilerini server-side cache'le (varsayılan 15 dakika TTL)
- Dashboard sayfalarında ISR (Incremental Static Regeneration) veya server components kullan
- Grafikleri lazy load et (`dynamic(() => import(...), { ssr: false })`)
- Büyük veri tablolarında virtualized scrolling (react-window veya @tanstack/react-virtual)
- Image optimization for map assets
- Bundle size tracking — recharts ve react-simple-maps'i dynamic import et

### 11.2 Güvenlik
- Tüm dashboard route'ları auth middleware arkasında
- API keys asla client-side'da expose edilmemeli — hepsi server-side
- Rate limiting on API routes
- Input sanitization on all user inputs
- CSRF protection via NextAuth
- `.env.local` gitignore'da olmalı

---

## 12. MOCK DATA SİSTEMİ

API'ler henüz bağlanmadığında geliştirme yapabilmek için:

- `lib/mock/mockData.ts` — Gerçekçi mock veri üreten fonksiyonlar
- Her API client'ın mock modu olmalı (`USE_MOCK_DATA=true` env variable)
- Mock data gerçekçi olmalı: rastgele ama tutarlı, ülke isimleri gerçek, tarihler tutarlı
- Mock data son 12 ay için günlük veri üretmeli
- Development'ta otomatik mock, production'da gerçek API

---

## 13. İMPLEMENTASYON SIRASI

1. **Adım 1:** Types tanımla (`types/analytics.ts`)
2. **Adım 2:** Mock data sistemi kur (`lib/mock/mockData.ts`)
3. **Adım 3:** Dashboard layout oluştur (sidebar, topbar, responsive layout)
4. **Adım 4:** Filter sistemi kur (context, components)
5. **Adım 5:** KPI kartları ve overview sayfası
6. **Adım 6:** Chart komponentleri (recharts ile)
7. **Adım 7:** Her alt sayfa (downloads, revenue, reviews, conversion, growth)
8. **Adım 8:** Dünya haritası (react-simple-maps)
9. **Adım 9:** Export sistemi (CSV/Excel)
10. **Adım 10:** Bildirim sistemi
11. **Adım 11:** Auth sistemi (NextAuth + Prisma + roles)
12. **Adım 12:** Kullanıcı yönetimi sayfası
13. **Adım 13:** Gerçek API client'ları (App Store Connect, Google Play)
14. **Adım 14:** Firebase ve RevenueCat entegrasyonu (opsiyonel)
15. **Adım 15:** Performance optimizasyonları
16. **Adım 16:** Test ve polish

---

## 14. ÖNEMLİ NOTLAR

- Mevcut admin panel (`/admin/page.tsx`) bozulmamalı — dashboard ayrı bir route olmalı
- Mevcut Tailwind config'deki custom renkler ve design tokens kullanılmalı
- Kod tamamen TypeScript olmalı, `any` tipi kullanılmamalı
- Her komponent kendi dosyasında olmalı (tek dosyada birden fazla component olmamalı)
- Console.log temizlenmeli, production-ready kod yazılmalı
- Hata yönetimi her API çağrısında try-catch ile yapılmalı
- Tüm metinler İngilizce (dashboard UI'ı sadece EN, i18n gereksiz bu bölümde)
- Responsive: mobilde sidebar drawer olmalı, tablolar horizontal scroll yapmalı
- Accessibility: ARIA labels, keyboard navigation, color contrast
- Her dosyanın başında kısa JSDoc yorum satırı olmalı

---

## SONUÇ

Bu prompt'u birebir takip ederek, Doorwin projesine `/admin/dashboard` altında tam kapsamlı, profesyonel, responsive ve production-ready bir Analytics Dashboard ekle. Önce mock data ile çalışır hale getir, sonra gerçek API'leri bağlamaya hazır bırak. Sade, hızlı, veri-odaklı bir arayüz olsun.
