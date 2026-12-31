# Football Draft XI

🇬🇧 [English README](README.md)

**İki kişilik futbol draft oyunu.** Rakibinle aynı masadan sırayla futbolcu seçiyor, en güçlü on biri kurmaya çalışıyorsunuz. Online eşleşme, botlara karşı, turnuva ya da arkadaşınla; tarayıcıda, telefona kurulabilen uygulama olarak ve Android APK olarak çalışır.

**Oyna:** [football-draft-xi.web.app](https://football-draft-xi.web.app/) — online modlar dahil oyunun tamamı.

**Çevrimdışı sürüm:** [emretomba.github.io/football-draft-xi](https://emretomba.github.io/football-draft-xi/) — aynı oyunun tek dosyalık, online modları olmayan hali (bota karşı, botlarla turnuva, aynı ekranda iki kişi).

| Ana menü | Koyu tema · English |
|---|---|
| ![Football Draft XI ana menü](docs/screenshots/menu.png) | ![](docs/screenshots/menu-dark-en.png) |

## Özellikler
- **324 kart, 27 dönem-lig kadrosu (11 + 1 yedek), 28 teknik direktör, 12 formasyon.** Her kart o dönemdeki o ligdeki performansına göre ayrı puanlanır.
- **Draft:** taş-kağıt-makasla başlayan ABAB seçim sırası, formasyon ve teknik direktör seçimi, üç zar (dönem/lig değiştir, formasyon/direktör seçeneklerini yenile, masayı karıştır; karıştırma dışındakiler tekrar kullanılabilir), mevki uyumu ve kimya (uyruk, lig, era, kaptan, teknik direktör).
- **Maç:** puan farkına göre kazanma olasılığı, ~15 saniyelik 2D maç görünümü (22 oyuncu ve top sahada; online iki oyuncu da aynı maçı görür), gol dakikaları ve asistlerle maç raporu; 90 dakika berabere biterse 120. dakikaya kadar uzatma, yine eşitse 5'er atışlık canlı penaltı serisi.
- **Denge:** formasyon ve direktör teklifleri eşit olasılıklı; kimya kuralları ve reytingler bot maçı simülasyonuyla ayarlandı.
- **Yeniden bağlanma:** sayfa kapanır ya da internet giderse 45 saniye içinde aynı maça kaldığın yerden dönersin.
- **Rank ve sıralama:** galibiyet puanı ancak iki oyuncu da aynı sonucu bildirince veritabanı kurallarınca kabul edilir; ilk 50 oyuncu 🏆 ekranında. Hatalar ve günlük sayaçlar veritabanında `logs` ve `stats` altındadır.
- **Modlar:** hızlı maç (online eşleşme), bota karşı (Kolay / Normal / Zor), turnuva (4 kişilik herkese açık dereceli turnuva, davetle özel turnuva — boş yerler botla dolar — ya da tur tur sertleşen botlar), arkadaşla oyna (oda linki, kod, çevrimiçi listeden davet, aynı ekran).
- **Sosyal:** takma adla anında oyna, Google ile bağlayınca arkadaş listesi her cihazda gelir. Maç sonunda rövanş ve arkadaş ekleme.
- **Dayanıklı online:** rakip çıkarsa yerini yapay zekâ alır; bağlantı koparsa kayıt sunucudan kendiliğinden silinir.
- **Retro çıkartma albümü tasarımı:** krem kâğıt, lacivert mürekkep, kırmızı ve hardal. Cihaz ayarına göre açık/koyu tema.
- **Kart reytingleri (80–99):** ün ve kalite, takımdaki rol, bireysel ödüller ve en iyi sezon tek cetvelle ölçülür; süren 20'ler 2 puan düşüktür. Kademeler: 95–99 efsane · 90–94 lacivert yaldız · 85–89 hardal · 80–84 mercan. Mevki dışında: 70–79 nane · 55–69 mavi · 40–54 kahverengi.
- **Takım puanı:** reyting ortalaması + kimya, ikisi de tam sayı. Yakın mevki −6, uzak mevki −30, kalede saha oyuncusu −40.
- **Kimya:** aynı uyruk, lig ya da dönemden 3 kişi +1, 5 kişi +2, 7 kişi +3. Kaptan iki kişi, teknik direktör bir kişi sayılır.
- **Görevler:** günde 3 görev ve kalıcı başarımlar arma şekilleri, desenleri ve renkleri açar; maça etkisi yoktur.
- **Misafirler** bot, bot turnuvası ve aynı ekran oynar; online modlar Google ile giriş ister.
- **Animasyon ve ses:** kartlar masaya dağıtılır, ~15 saniyelik canlı skor akışı, gol/kurtarış efektleri, konfeti. Efekt sesleri Kenney'nin CC0 ses paketlerinden, kısık sesle döngüde çalan bir oyun müziği; düdük ve gol sesi tarayıcıda üretilir; telefonda titreşim. Hepsi üst çubuktan tek dokunuşla kapanır.
- **Profil:** takma ad, kendi armanı tasarla (şekil, desen, iki renk, kısaltma), galibiyet/beraberlik/mağlubiyet, son maçlar, favori oyuncu ve formasyon. Maçta takım armanın renkleriyle görünür; rakiple çakışırsa ikinci renk.
- **Öğretici ilk maç:** bota karşı, her aşamada ipucu veren etkileşimli maç.
- **Türkçe + İngilizce:** cihaz diline göre açılır, üst çubuktan değişir.
- **Her yerde:** masaüstü ve yatay telefon düzeni (dikeyde "telefonunu yan çevir" ekranı ve uygulamayı yükleme önerisi), PWA, Capacitor ile Android/iOS.

| Draft | Canlı skor · uzatma | Sonuç |
|---|---|---|
| ![](docs/screenshots/draft.png) | ![](docs/screenshots/live.png) | ![](docs/screenshots/result.png) |
| **Taş · Kağıt · Makas** | **Diziliş** | **Profil ve arma** |
| ![](docs/screenshots/rps.png) | ![](docs/screenshots/arrange.png) | ![](docs/screenshots/profile.png) |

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
- **Android APK:** GitHub Actions'taki *Android APK* iş akışı her push'ta APK üretir (Actions → çalışma → *football-draft-xi-apk*). Yerelde: Android Studio kurulu iken `npm run android` (Studio'da açar) ya da `npm run android:apk`.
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
web/js/tasks.js         günlük görevler, başarımlar, arma kilitleri
web/js/i18n.js          Türkçe / İngilizce metinler
web/js/audio.js         ses efektleri, müzik, titreşim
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
Football Draft XI resmî değildir; hiçbir futbolcu, kulüp, lig ya da futbol kuruluşuyla bağlantılı değildir ve onlar tarafından onaylanmamıştır. Oyuncu adları yalnızca tanımlama amacıyla metin olarak yer alır; puanlar oyunun kendi değerlendirmesidir. Ücretsizdir, reklam ve satın alma içermez. Gizlilik politikası: `web/privacy.html`. **Tüm hakları saklıdır.** Kaynak kodu okunabilsin diye açıktır; yazılı izin olmadan kopyalanamaz, değiştirilemez, yeniden yayınlanamaz, barındırılamaz ve ticari amaçla kullanılamaz (`LICENSE`). 5 Aralık 2026'dan önceki sürümler MIT lisanslıydı. Üçüncü taraf parçalar kendi lisanslarıyla gelir: fontlar (Alfa Slab One, Work Sans) SIL Open Font License 1.1, bayraklar flag-icons (MIT), Firebase SDK (Apache 2.0), Kenney ses efektleri (CC0).
