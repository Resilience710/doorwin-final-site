# İlk Admin Kullanıcısı Oluşturma

Supabase Auth geçişi sonrası ilk admin kullanıcısını manuel oluşturmak gerekiyor.

## Yöntem 1: Supabase Dashboard (Önerilen)

1. https://supabase.com/dashboard → `rdnupvwpysvdoijwtfww` projesine gir
2. Sol menüde **Authentication** → **Users**
3. Sağ üstte **Add user** → **Create new user**
4. Bilgileri gir:
   - **Email**: `ozgeozcanuyanik@gmail.com` (veya istediğin email)
   - **Password**: Güçlü bir şifre (en az 8 karakter)
   - **Auto Confirm User**: ✅ İşaretli olsun (email doğrulama atlanacak)
5. **Create user** bas

## Yöntem 2: SQL (Alternatif)

SQL Editor'de çalıştır:

```sql
-- Bu yöntem Supabase'in kendi API'sini kullanmadığı için şifre hash'lenmez.
-- Dashboard yöntemi önerilir. Bu örnek sadece referans için.
SELECT auth.uid(); -- mevcut kullanıcıyı kontrol
```

## Yöntem 3: API ile (sonraki adımlar için)

İlk admin oluştuktan sonra, yeni kullanıcılar **Admin Panel → Kullanıcılar** butonundan eklenir:

1. İlk admin hesabıyla `/admin`'e gir
2. Sağ üstte **Kullanıcılar** butonuna bas
3. Yeni kullanıcı için email + şifre gir → **Kullanıcı Ekle**

## Test

1. `/admin` sayfasına git
2. Yeni oluşturduğun email + şifre ile giriş yap
3. Başarılı girişte header'da email'in görünmeli

## Supabase Auth ayarları (opsiyonel)

**Authentication** → **Providers** → **Email** altında:
- **Enable Email Signups**: ❌ Kapat (sadece admin panel üzerinden kullanıcı eklensin)
- **Confirm email**: ❌ Kapat (admin panelinden oluşturulan kullanıcılar zaten confirmed)

## Şifre unutulursa

Dashboard → Authentication → Users → kullanıcıyı seç → **Send password recovery** veya doğrudan **Reset password**.

## Anon Key (opsiyonel)

`.env.local`'da `NEXT_PUBLIC_SUPABASE_ANON_KEY` boşsa service_role key kullanılır (çalışır). Daha güvenli olması için anon key eklemek istersen:

1. Supabase → Project Settings → API
2. **anon public** key'i kopyala
3. `.env.local`'a yaz:
   ```
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
   ```
