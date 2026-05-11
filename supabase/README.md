# Supabase Setup

## 1. Gerekli API Key'ler

### Supabase (zorunlu)
https://supabase.com adresinden ücretsiz proje oluştur.

Project Settings → API sayfasından:

| Key | Env variable | Not |
|-----|-------------|-----|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` |
| service_role key | `SUPABASE_SERVICE_ROLE_KEY` | ⚠️ Bu key backend-only, asla client'a gitmemeli |

**Not:** `anon` key değil, `service_role` key kullan. Service role RLS'i bypass edip upsert yapabilir.

### Vercel Cron (opsiyonel)
Sadece production'da otomatik saatlik sync için:

| Env variable | Nereden |
|-------------|---------|
| `CRON_SECRET` | Rastgele bir string üret (`openssl rand -hex 32`) |

Vercel Dashboard → Settings → Environment Variables → ekle. Vercel cron her çağrıda bu değeri Authorization header'ına otomatik koyar.

## 2. Database Kurulumu

1. Supabase projene gir
2. SQL Editor aç
3. `schema.sql` dosyasının içeriğini yapıştır ve çalıştır
4. 8 tablo oluşacak:
   - `analytics_snapshots` — Dashboard için snapshot cache
   - `daily_downloads` — Günlük indirme verileri
   - `daily_revenue` — Günlük gelir verileri
   - `reviews` — iOS + Android yorumlar
   - `subscribers` — Newsletter kayıtları
   - `contacts` — İletişim formu mesajları
   - `sync_log` — Senkronizasyon logları
   - `blog_posts` — Blog yazıları (opsiyonel migration için)

## 3. Veri Akışı

```
╔══════════════════════════════════════════════════════╗
║  App Store API ──┐                                    ║
║                   ├──► syncWorker ──► Supabase DB     ║
║  Google Play API ─┘         ▲                         ║
║                              │                         ║
║                   ┌──────────┴──────────┐             ║
║                   │                      │             ║
║             Vercel Cron              Admin Panel      ║
║           (her saat başı)          ("Sync" butonu)    ║
║                                                        ║
║  Dashboard ◄── Supabase (hızlı okuma, API bypass)    ║
╚══════════════════════════════════════════════════════╝
```

### Sync nasıl tetiklenir?

**Manuel:** Admin panelindeki "Verileri Senkronize Et" butonu
**Otomatik:** Vercel Cron saatte bir `/api/cron/sync` çağırır
**API:** `POST /api/admin/sync` (JWT token gerekli)

### Dashboard nasıl okuma yapar?

1. `getAnalyticsFromSupabase()` çağrılır
2. `analytics_snapshots` tablosundan **expires_at > now()** olan en son snapshot alınır
3. Fresh snapshot yoksa: Canlı API'ye düşer (fallback)

**Sonuç:** Dashboard < 500ms yüklenir, API rate limit'e takılmaz.

## 4. Test

```bash
# 1. Subscribe testi (Supabase'e yazmalı)
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","source":"test"}'

# 2. Supabase'de kontrol et
# Table Editor → subscribers → yeni satır olmalı

# 3. Admin girişi yap, "Verileri Senkronize Et" butonuna tıkla
# sync_log tablosunda status='completed' görmeli
```
