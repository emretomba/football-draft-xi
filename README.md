# Draft XI

**İki kişilik futbol draft oyunu.** Rakibinle aynı masadan sırayla futbolcu seçiyor, en güçlü on biri kurmaya çalışıyorsunuz. Online eşleşme, botlara karşı, turnuva ya da arkadaşınla; tarayıcıda, telefona kurulabilen uygulama olarak ve Android APK olarak çalışır.

![Draft XI ana menü](docs/screenshots/menu.png)

## Özellikler
- **319 kart, 29 dönem-lig XI'i, 28 teknik direktör, 14 formasyon.** Her kart o dönemdeki o ligdeki performansına göre ayrı puanlanır.
- **Draft:** penaltı atışlarıyla başlayan ABAB seçim sırası, formasyon ve teknik direktör seçimi, üç zar (dönem/lig değiştir, masayı karıştır), mevki uyumu ve kimya (uyruk, lig, kaptan, teknik direktör).
- **Maç:** puan farkına göre kazanma olasılığı, gol dakikaları ve asistlerle maç raporu.
- **Modlar:** hızlı maç (online eşleşme), bota karşı (Kolay / Normal / Zor), turnuva (online ya da tur tur sertleşen botlar), arkadaşla oyna (oda linki, kod, çevrimiçi listeden davet, aynı ekran).
- **Sosyal:** takma adla anında oyna, Google ile bağlayınca arkadaş listesi her cihazda gelir. Maç sonunda rövanş ve arkadaş ekleme.
- **Dayanıklı online:** rakip çıkarsa yerini yapay zekâ alır; bağlantı koparsa kayıt sunucudan kendiliğinden silinir.
- **Retro çıkartma albümü tasarımı:** krem kâğıt, lacivert mürekkep, kırmızı ve hardal. Cihaz ayarına göre açık/koyu tema.
- **Kart kademeleri:** 3.0 nane · 3.5 mercan (taramalı) · 4.0 hardal (noktalı) · 4.5 lacivert yaldız · 5.0 kırmızı çizgili efsane (parıltı efekti). Renk körlüğünde de ayrışsın diye desenli; yarım yıldızlar, bayraklı lig etiketleri.
- **Animasyon ve ses:** kartlar masaya dağıtılır, ~15 saniyelik canlı skor akışı, gol/kurtarış efektleri, konfeti. Efekt sesleri, müzik ve tribün sesi tarayıcıda üretilir (dosya yok); telefonda titreşim. Hepsi üst çubuktan tek dokunuşla kapanır.
- **Profil:** takma ad, kendi armanı tasarla (şekil, desen, iki renk, kısaltma), galibiyet/beraberlik/mağlubiyet, son maçlar, favori oyuncu ve formasyon. Maçta takım armanın renkleriyle görünür; rakiple çakışırsa ikinci renk.
- **Öğretici ilk maç:** bota karşı, her aşamada ipucu veren etkileşimli maç.
- **Türkçe + İngilizce:** cihaz diline göre açılır, üst çubuktan değişir.
- **Her yerde:** masaüstü ve yatay telefon düzeni (dikeyde "telefonunu yan çevir" ekranı ve uygulamayı yükleme önerisi), PWA, Capacitor ile Android/iOS.

| Draft | Canlı skor | Sonuç |
|---|---|---|
| ![](docs/screenshots/draft.png) | ![](docs/screenshots/live.png) | ![](docs/screenshots/result.png) |
| **Diziliş** | **Profil ve arma** | **Koyu tema · English** |
| ![](docs/screenshots/arrange.png) | ![](docs/screenshots/profile.png) | ![](docs/screenshots/menu-dark-en.png) |

![Telefon, yatay](docs/screenshots/phone.png)

## Teknik
- **Ön yüz:** derleme adımı olmayan tek sayfa, saf JavaScript + CSS (`web/index.html`, `web/css/style.css`, `web/js/`). Fontlar, bayraklar ve Firebase SDK projede, dış CDN'e bağımlılık yok.
- **Online:** Firebase Realtime Database + Authentication (`web/net-firebase.js`).
  - Lobi ve maç odaları `/rooms/<oda>/peers/<peer>`; `onDisconnect` ile sekme kapanınca temizlenir.
  - **Kilit adımlı (lockstep) senkron:** iki istemci aynı tohumla aynı rastgeleliği üretir (mulberry32), her oyuncu yalnızca kendi hamlelerini sırayla yazar. Sunucuda oyun mantığı yok; iki ekran bit bit aynı maçı oynar. Arayüz animasyonları ayrı bir RNG kullanır, senkronu bozmaz.
  - Eşleşme deterministik: aynı kuyruktaki oyuncular `(since, peer)` sırasına göre ikişerli eşlenir, el sıkışma ile doğrulanır.
  - Güvenlik kuralları `database.rules.json`: herkes yalnızca kendi kaydını yazar, arkadaş listesi yalnızca sahibine açık.
- **Mobil:** PWA (manifest + service worker) ve Capacitor 6 Android projesi (`android/`, yatay kilitli), paylaşım için `@capacitor/share`, titreşim için `@capacitor/haptics`.
- **Test:** `npm test` iki tarayıcı sekmesini sahte bir Firebase üzerinde birbirine karşı oynatır (hızlı maç, rövanş, oda kodu, davet, arkadaş ekleme, rakibin çıkması) ve iki ekranın skor, kadro, diziliş ve maç olaylarının birebir aynı olduğunu doğrular; çevrimdışı modları da oynar.
- **CI/CD (GitHub Actions):** her push'ta testler, `main`'e push'ta Firebase'e yayın, Android APK derlemesi (`v*` etiketinde Release'e eklenir).

## Kurulum ve yayın

### 1. Firebase projesi (bir kez)
1. https://console.firebase.google.com → **Proje ekle** (Analytics gerekmez).
2. **Authentication → Sign-in method:** **Anonymous** ve **Google**'ı aç.
3. **Realtime Database → Create database:** konum **europe-west1 (Belçika)**, **Locked mode**.
4. **Proje ayarları → Uygulamalarınız → Web (</>)**: uygulamayı kaydet, gösterilen `firebaseConfig` bloğunu bir metin dosyasına kopyala. İçinde `databaseURL` yoksa Realtime Database sayfasındaki adresi `databaseURL: "https://..."` satırı olarak ekle.

### 2. Projeyi yapılandır
```bash
npm install
npm run configure -- --config firebase.txt --email iletisim@adresin.com
```
Bu komut `web/firebase-config.js`, `.firebaserc`, paylaşım önizlemesi adresi ve gizlilik politikasındaki iletişim e-postasını doldurur. Kendi alan adın varsa `--site https://alanadin.com/` ekle. Firebase web yapılandırması gizli değildir, depoya commit edilebilir.

### 3. Yayınla
```bash
npx firebase-tools login
npm run deploy        # site + veritabanı kuralları
```
Site `https://<proje-id>.web.app` adresinde açılır; oda linkleri `…/#oda-k7m2p` şeklindedir.

**Otomatik yayın (isteğe bağlı):** Firebase → Proje ayarları → Hizmet hesapları → *Yeni özel anahtar oluştur*. İnen JSON'un tamamını GitHub deposunda **Settings → Secrets → Actions** altına `FIREBASE_SERVICE_ACCOUNT` adıyla ekle. Bundan sonra `main`'e her push siteyi günceller.

### Yerelde çalıştırma ve test
```bash
npm run serve                      # http://localhost:8080
npx playwright install chromium    # bir kez
npm test
```

## Mobil
- **PWA:** siteyi telefonda aç. Android Chrome'da *Uygulamayı yükle*, iPhone Safari'de *Paylaş → Ana Ekrana Ekle*.
- **Android APK:** GitHub Actions'taki *Android APK* iş akışı her push'ta APK üretir (Actions → çalışma → *draft-xi-apk*). Yerelde: Android Studio kurulu iken `npm run android` (Studio'da açar) ya da `npm run android:apk`.
- **iOS:** Mac + Xcode ile `npx cap add ios` → `npm run ios`.
- `web/` içinde değişiklik yaptıktan sonra `npm run sync`.

Mağaza öncesi bilinen sınırlar: uygulama içinde *Google ile bağla* gizli (WebView'de Google penceresi açılmaz; `@capacitor-firebase/authentication` ile eklenecek) ve oda linkleri uygulamayı değil siteyi açar (App Links için imza parmak izi gerekir); uygulamadaki oyuncu oda koduyla katılır.

## Proje yapısı
```
web/                    yayınlanan site (oyun, gizlilik, 404, PWA, fontlar, bayraklar, Firebase SDK)
web/css/style.css       tüm tasarım (tema değişkenleri, kartlar, ekranlar, yatay telefon düzeni)
web/js/data.js          kartlar, XI'ler, direktörler, formasyonlar
web/js/game.js          oyun mantığı, bot, online senkron, oyun ekranları
web/js/ui.js            menü, lobi, üst çubuk, pencereler, döndürme ekranı
web/js/profile.js       profil, arma çizimi, istatistikler
web/js/i18n.js          Türkçe / İngilizce metinler
web/js/audio.js         ses efektleri, müzik, tribün, titreşim
web/js/tutorial.js      öğretici maç
web/net-firebase.js     online katman
android/                Capacitor Android projesi
assets/                 uygulama ikonu ve açılış ekranı kaynakları (npx @capacitor/assets generate)
scripts/configure.mjs   Firebase/site/e-posta yapılandırması
tests/                  uçtan uca testler + sahte Firebase
database.rules.json     veritabanı güvenlik kuralları
.github/workflows/      test, yayın, APK
```

## Kota
Firebase ücretsiz Spark planı (yaklaşık): Realtime Database'de aynı anda 100 bağlantı, 1 GB veri, ayda 10 GB indirme. Bir maç birkaç KB harcar. Güncel limitler Firebase konsolunda.

## Yasal
Draft XI resmî değildir; hiçbir futbolcu, kulüp, lig ya da futbol kuruluşuyla bağlantılı değildir ve onlar tarafından onaylanmamıştır. Oyuncu adları yalnızca tanımlama amacıyla metin olarak yer alır; puanlar oyunun kendi değerlendirmesidir. Ücretsizdir, reklam ve satın alma içermez. Gizlilik politikası: `web/privacy.html`. Fontlar (Alfa Slab One, Work Sans) SIL Open Font License 1.1 ile, bayraklar flag-icons (MIT) lisansıyla dağıtılır (`web/fonts/`, `web/flags/LICENSE.txt`).

---

### English summary
Draft XI is a two-player football draft game: take turns picking players from shared tables and build the strongest XI. Play online (matchmaking, room links, invites, friends list), against bots, in a tournament, or on one screen. Vanilla JS front end with no build step; online play uses Firebase Realtime Database with a deterministic lockstep model (shared-seed RNG, each client publishes only its own inputs), so there is no game server. Retro sticker-album design with light/dark themes, five colour-and-pattern card tiers, synthesized sound, haptics, crest-based profiles, an interactive tutorial and Turkish/English UI. Ships as a website, a PWA and a Capacitor Android app (landscape), with Playwright end-to-end tests that pit two browser tabs against each other and verify both screens play the identical match, plus GitHub Actions for tests, Firebase deploys and APK builds.
