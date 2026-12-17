# Yemek Listesi

İki kişilik bir hane için haftalık yemek planı. Telefona kurulan bir PWA (Android ve iOS).
Biri planlar, öbürü görür ve ekleme yapabilir; değişiklikler diğer telefona anında düşer.

Uygulama özeldir: kayıt kapalı, arama motorlarına kapalı, veriye yalnızca hanenin iki üyesi erişebilir.
Kendi haneniz için kurmak isterseniz aşağıdaki "Canlıya alma" adımlarını izleyin; ücretsiz Supabase ve
Netlify (ya da Cloudflare Pages) planları yeterlidir.

| Bugün | Hafta | Yemek | Alışveriş |
| --- | --- | --- | --- |
| ![Bugün](docs/bugun.webp) | ![Hafta](docs/hafta.webp) | ![Yemek](docs/yemek.webp) | ![Alışveriş](docs/alisveris.webp) |

Ekran görüntülerindeki veriler lokal test verisidir.

## Mimari

| Katman | Seçim |
| --- | --- |
| Arayüz | Vite + React + TypeScript, Tailwind CSS, React Router |
| Veri | TanStack Query (iyimser güncelleme, çevrimdışı önbellek localStorage'da) |
| Arka uç | Supabase: Postgres, Auth (e-posta + şifre), Realtime |
| PWA | vite-plugin-pwa (injectManifest, `src/sw.ts`), güncelleme bildirimi |
| Barındırma | Statik SPA (Netlify ya da Cloudflare Pages) |

**Güvenlik nerede?** Asıl koruma veritabanında. Her tablo RLS ile hane üyeliğine bağlı
(`private.is_household_member`); anonim role hiçbir tabloda yetki yok. İstemcideki kontroller yalnızca
arayüz içindir. Planlayıcı/üye ayrımı da yalnızca arayüzdedir: iki üye de planı yazabilir.

**Neler istemciye gider?** Yalnızca Supabase URL'si ve publishable key. Bunlar gizli değildir; RLS
olmadan tek başlarına hiçbir veri açmazlar. Secret (service role) anahtarı yalnızca lokal kurulum
script'inde kullanılır, `VITE_` öneki taşımadığı için derlemeye girmez.

**Not:** JS dosyaları herkese açık indirilebilir (uygulamanın kodu, veriniz değil). Siteyi tamamen
gizlemek isterseniz Cloudflare Access ile önüne e-posta doğrulaması konabilir (isteğe bağlı).

### Klasörler

```
src/
  app/          yönlendirme, kabuk, oturum koruması
  features/     ekranlar: today, week, library, plan (paneller), more, auth
  data/         Supabase sorguları, iyimser güncellemeler, realtime
  lib/          tarih, Türkçe arama, menü/özet hesapları (birim testli)
  i18n/tr.ts    tüm arayüz metinleri
  sw.ts         service worker
supabase/
  migrations/   şema, RLS, realtime, dish_usage görünümü
  tests/        pgTAP: RLS ve "üçüncü kişi hiçbir şey göremez" testleri
scripts/
  setup-household.ts   kullanıcı + hane + öğün + başlangıç kütüphanesi
  seed/dishes.ts       80 klasik ev yemeği (malzemeler tahmini, düzenlenebilir)
config/headers.ts      CSP ve diğer güvenlik başlıkları (_headers dosyasına yazılır)
tests/e2e/             Playwright: iki telefonla realtime testi, ekran görüntüleri
```

## Lokal geliştirme

Gerekenler: Node 24+, pnpm, Docker (OrbStack ya da Docker Desktop), Google Chrome (e2e testleri için).

```bash
pnpm install
pnpm db:start          # lokal Supabase (Docker)
pnpm exec supabase status -o env   # çıkan API_URL / PUBLISHABLE_KEY / SECRET_KEY değerleri
cp .env.example .env.local         # ve değerleri doldur
pnpm setup:dev         # test kullanıcıları + hane + 80 yemek
pnpm dev               # http://localhost:5173
```

Test hesapları `scripts/users.dev.json` içinde (yalnızca lokal veritabanı için).

### Testler

```bash
pnpm typecheck
pnpm test        # birim testleri (tarih, arama, menü özeti, reyon tahmini)
pnpm test:db     # pgTAP: RLS, anonim erişim, üçüncü kullanıcı
pnpm test:e2e    # üretim derlemesi + güvenlik başlıklarıyla iki telefonda realtime
pnpm test:e2e screens   # ekran görüntüleri: test-results/screens/
```

### Şema değişikliği

```bash
pnpm exec supabase migration new kisa_aciklama   # supabase/migrations/ altına yeni dosya
pnpm db:reset          # tüm migration'ları baştan uygular (lokal veriyi siler)
pnpm db:types          # src/types/database.ts'i yeniden üretir
pnpm test:db
```

Her yeni tabloda: RLS aç, `is_household_member` politikası yaz, anonim role yetki verme ve
`supabase/tests/rls.test.sql` içindeki testleri güncelle.

## Canlıya alma

> Alan adı, barındırma ve kullanıcı bilgileri netleşince bu bölüm kesinleşecek.

### 1. Supabase projesi (panelden)

1. supabase.com → New project. Bölge: **Frankfurt (eu-central-1)**. Güçlü bir veritabanı şifresi belirleyin.
2. Authentication → Sign In / Providers → **Allow new users to sign up: kapalı**.
3. Authentication → Sign In / Providers → Email: **Confirm email kapalı** (kullanıcıları biz oluşturuyoruz).
4. Authentication → URL Configuration → Site URL: `https://<alt-alan-adı>`; Redirect URLs: aynı adres.
5. Project Settings → API Keys: publishable key ve secret key'i not edin.

SMTP gerekmez: kayıt ve "şifremi unuttum" akışları kapalı, şifreler script ya da panelden değiştirilir.

### 2. Şema ve kullanıcılar (lokalden)

```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref <proje-ref>
pnpm exec supabase db push        # migration'ları canlı veritabanına uygular

cp scripts/users.example.json scripts/users.local.json   # gerçek e-posta, isim, güçlü şifreler
# .env.production.local: SUPABASE_URL ve SUPABASE_SECRET_KEY (canlı)
pnpm setup:prod
```

`users.local.json` ve `.env.production.local` git'e girmez. Kurulumdan sonra
`users.local.json` dosyasını silebilir ya da şifreleri bir parola yöneticisine taşıyabilirsiniz.

### 3. Barındırma

Derleme komutu `pnpm build`, yayın klasörü `dist`. Ortam değişkenleri (yalnızca bu ikisi):

```
VITE_SUPABASE_URL=https://<proje-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Derleme `dist/_headers` (CSP, HSTS, noindex, önbellek kuralları) ve `dist/_redirects` (SPA yönlendirmesi)
dosyalarını üretir; Netlify ve Cloudflare Pages ikisi de bu dosyaları okur.

### 4. DNS

Alt alan adı için barındırma servisinin verdiği hedefe bir **CNAME** kaydı ekleyin
(ör. `sofra.ornek.com → <site>.netlify.app` ya da `<proje>.pages.dev`). HTTPS sertifikası otomatik gelir.

### Kontrol listesi

- [ ] `https://<alan-adı>/robots.txt` → `Allow: /` (`Disallow: /` olursa arama motorları noindex başlığını göremez)
- [ ] Yanıt başlıklarında `Content-Security-Policy`, `Strict-Transport-Security`, `X-Robots-Tag: noindex`
- [ ] Giriş yapmadan `/bugun` → giriş ekranına yönlendiriyor
- [ ] Bir telefonda eklenen yemek diğerinde yenilemeden görünüyor

## Kullanıcı yönetimi

- **Şifre değiştirme:** `users.local.json` içindeki şifreyi değiştirip
  `node --env-file=.env.production.local scripts/setup-household.ts scripts/users.local.json --reset-passwords`
  ya da Supabase paneli → Authentication → Users → kullanıcı → Reset password / Update.
- **Yeni kullanıcı:** dosyaya ekleyip script'i yeniden çalıştırın; var olanlara dokunmaz.
- Script tekrar çalıştırılabilir: eksikleri ekler, kütüphaneyi bir kez yükler (`--force-seed` ile eksik yemekleri tamamlar).

## Telefona kurulum

Uygulamada **Daha fazla → Telefona yükle** ekranı adım adım anlatır. Kısaca:

- **iPhone (Safari):** Paylaş → Ana Ekrana Ekle. Safari dışındaki tarayıcılardan kurulamaz.
- **Android (Chrome):** menü (⋮) → Uygulamayı yükle / Ana ekrana ekle.

Yeni sürüm yayınlandığında uygulamanın altında "Yeni sürüm var" bildirimi çıkar.

## Faz 2'de planlananlar

Bildirimler (Web Push, VAPID anahtarları + Edge Function + pg_cron), alışveriş listesi,
sürükle-bırak ile taşıma, fotoğraflar (özel bucket + imzalı URL), yorumlar.

## Lisans

[MIT](LICENSE)
