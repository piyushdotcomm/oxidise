<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="oxidise qisqichbaqasi">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Ilovangizni Rust'da qayta yozing va u hamon xuddi shunday ishlashini isbotlang.
</p>

<p align="center"><b>Hujjatlar:</b> <a href="https://oxidise.dev/uz">https://oxidise.dev/uz</a></p>

<p align="center"><a href="translations.md">🌐 Boshqa tillar</a></p>

<p align="center"><sub>Bu tarjima hamjamiyat tomonidan yuritiladi va <a href="../README.md">inglizcha README</a>dan ortda qolishi mumkin.</sub></p>

## Homiylar

## Tezkor boshlash

Buni kod yozuvchi agentingizga joylashtiring:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Yoki o'zingiz o'rnating:

```sh
cargo install oxidise   # yoki: npm install -g oxidise
oxidise setup           # uni Claude Code, Codex, Cursor, Gemini CLI va OpenCode'ga qo'shadi
oxidise doctor          # asl dasturingizga kerak bo'lgan runtime'larni tekshiradi, har biri uchun tuzatish yo'li bilan
```

Yoki paket menejeri orqali (`.deb` har bir relizga biriktirilgan; batafsil: [o'rnatish](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Yozib olish asl dasturning haqiqiy kodini ishga tushiradi. Nusxa ustida ishlang va serverni test ma'lumotlar bazasiga yo'naltiring.
> `record --sandbox` va `app record --sandbox` uni tarmoqsiz, repozitoriyni faqat o'qish rejimida va CPU cheklovi bilan ishga tushiradi (macOS'da sandbox-exec, Linux'da bubblewrap; `doctor` u bor-yo'qligini tekshiradi). macOS'da xotira cheklovi yo'q, Linux yo'li esa hali ishga tushirilmagan (qarang: [STATUS.md](STATUS.md)).

> [!TIP]
> **Agentlar:** o'rnatish qadamlari, barcha buyruqlar va portlash jarayoni uchun [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) ni o'qing.

## Qanday ishlaydi

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/uz-dark.svg">
    <img src="assets/how-it-works/uz-light.svg" width="880" alt="analyze nimani portlashni rejalaydi; oxidise go ko'prik quradi, yozib oladi, portni agentingizga beradi va gate orqali o'tkazadi, yozib olingan har bir holat mos kelguncha takrorlaydi; so'ng enable chaqiruvlarni Rust'ga o'tkazadi">
  </picture>
</p>

**Nima tayyor hisoblanadi.** Sizning testlaringiz emas, xatti-harakat. `record` asl dasturni generatsiya qilingan va berilgan kirish ma'lumotlarida ishga tushiradi va har bir chaqiruv nima qaytarishi, nima tashlashi va nima chop etishini saqlaydi. Port `gate` o'tganda tayyor bo'ladi: yozib olingan har bir holat mos keladi (xato turlari ham), shuningdek fmt, clippy, `cargo test`, `unsafe` tekshiruvi, stub tekshiruvi va portga qo'yilgan yozib olingan javoblarni tekshirish ham o'tadi. Xato xabarlari sukut bo'yicha e'tiborga olinmaydi. `record --messages` ularni keyingi har bir `diff` va `gate`da solishtiradi. Go va Swift xabarlarni `--messages` bilan ham, usiz ham solishtiradi, Swift trap'lari bundan mustasno. O'z testlaringiz ham ishga tushadi.

**Bu isbot emas.** Oxidise port ishga tushirilgan holatlarda asl dastur bilan bir xil ekanini tekshiradi. [Anneal](https://github.com/google/anneal) esa Rust kodini spetsifikatsiyaga nisbatan isbotlaydi, masalan `unsafe` kodida aniqlanmagan xatti-harakat yo'qligini. `unsafe` saqlagan port ikkalasidan ham foydalana oladi: Anneal o'rnatilgan bo'lsa, `gate` uni ishga tushiradi va `anneal` qatorini chiqaradi.

**Testlaringiz holatlarga aylanadi.** `record --from-tests -- npx jest` (yoki `pytest`) asl dasturning o'z test to'plamini ishga tushiradi va uning birlikka qilgan har bir chaqiruvini yozib oladi. `--pin-clock` ikkala tomonda ham soat va tasodifiy sonlarni qotiradi, shuning uchun sanaga bog'liq kod ham mos kelishi mumkin.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Butun ilovani portlash: analyze uni rejalashtiradi, qarorlarni siz qabul qilasiz, app record uning haqiqiy xatti-harakatini yozib oladi, front door asl dastur oldida Rust'ni ishga tushiradi, birliklar hech narsa asl dasturga qaytmay qolguncha birma-bir ko'chadi, so'ng lift sof Rust ilovasini qoldiradi">
  </picture>
</p>

**Butun ilovalar: CLI va serverlar.** `app record` CLI'ni (chiqish kodi, stdout, stderr, yozilgan fayllar) yoki `--http` bilan serverning har bir so'rovga bergan javoblarini yozib oladi. `app front-door` `rust/app` yaratadi: kirish nuqtasini o'z zimmasiga oladigan va hali portlanmagan hamma narsani asl dasturga uzatadigan Rust binar fayli. `app wire` birliklarni birma-bir ko'chiradi, fallback ulushi nolga tushguncha `app replay` 100% da turishi kerak, `app lift` esa sof Rust ilovasini qoldiradi.

**Yon ta'sirlar ham hisobga olinadi.** Webhook yoki xatni yuborishni unutgan port muvaffaqiyatsiz bo'lishi kerak. `app record --effects http,smtp` (yoki `--effect-env WEBHOOK_URL=http-url`) ilovani har bir chiquvchi chaqiruv va xatni yozib oladigan mahalliy o'rinbosarlarga yo'naltiradi, `--db-dump "sqlite3 app.db .dump"` esa har bir so'rovdan keyin ma'lumotlar bazasini yozib oladi; replay port ham shunday qilishini tekshiradi.

**`app lift` nimani kutadi.** `oxidise obligations <repo>` asl dastur taklif qiladigan narsalarni sanab chiqadi (eksportlar, buyruqlar, flag'lar, marshrutlar, muhit o'zgaruvchilari, u ataylab xato bilan tugaydigan joylar), `--evidence` esa har bir bandni uni tekshiradigan yozib olingan holatlarga bog'laydi. `obligations --check` `app lift` oldida hali nima to'siq bo'lib turganini aytadi: hech bir holat tekshirmaydigan band, hech kim tasdiqlamagan guruh, `...` qatori bor kutilgan fayl, front door qilgan va hech bir holat tushuntirmaydigan fallback. Faqat eksportlarni to'liq sanab chiqish mumkin; qolgani detektorlar taniydigan narsalar, uni inson tasdiqlaydi (`obligations attest`) yoki bandni sababini ko'rsatib istisno qiladi (`obligations waive`); har bir qaror bitta ADR yozadi. MCP server `obligations`, `obligations_check` va `obligations_fallbacks` taklif qiladi; dastlabki ikkitasi faqat o'qiydi, uchinchisi faqat `write` yoki `inputs` berilganda yozadi, va ularning hech biri istisno qilmaydi, tasdiqlamaydi yoki holatni majburiyatga bog'lamaydi: qarorni siz qabul qilasiz. Oldingi versiya bilan qilingan port keyingi `app lift` paytida `obligations <repo> --check` hech narsa sanamay qolguncha to'xtab turadi.

**Asl dastur o'zgarishda davom etyaptimi?** `app drift` asl dasturni uning yozuviga qarshi qayta ishga tushiradi va endi boshqacha javob beradiganlarni sanab chiqadi, [GitHub Action](install.md#in-ci) esa har bir push'da `gate` ishga tushiradi.

**Qarorni siz qabul qilasiz.** Portning xatti-harakatini tuzatganingizda, `rules --add "<rule>"` uni saqlaydi va keyingi har bir agent prompti uni o'z ichiga oladi. oxidise yozadigan hamma narsa `<repo>/rust/` ichida turadi.

**Hisobot yoki migratsiya, o'zingiz tanlaysiz.** `analyze` va `profile` faqat hisobot beradi: nimani portlash kerakligi bo'yicha tartiblangan reja va real yuklama ostida nima eng ko'p vaqt olishi. Bular oddiy buyruqlar, shuning uchun hisobot hech qanday token sarflamaydi. `go` bitta birlikni ko'chiradi: eng qaynoq funksiya uchun ko'prik quradi, uni yozib oladi, portni agentingizga beradi, so'ng yig'adi, solishtiradi va `gate` orqali o'tkazadi, hammasi mos kelgandagina yoqadi. `go` uchun `profile` kerak, shuning uchun u TS/JS, Python, Go, Ruby va Java uchun ishlaydi; TS/JS va Python'da birlikni joyida yoqadi (`disable` uni qayta o'chiradi), qolganlarida esa `gate` va `bench`'dan keyin to'xtaydi. PowerShell birliklari `bridge`, `record`, `diff`, `gate` va `enable` bosqichlaridan qo'lda o'tadi: `profile` PowerShell'ni ishga tushirmaydi.

**Bitta ishga tushirish qancha davom etadi.** Bitta `go` ishga tushirishi bitta birlikni portlaydi, ko'pi bilan `--rounds` agent navbati bilan (standart 3): biri port uchun, so'ng har bir muvaffaqiyatsiz diff yoki gate uchun bittadan. Butun ilova har bir birlik uchun bitta ishga tushirishdan iborat, shuning uchun istalganidan keyin to'xtashingiz mumkin.

**Reja uchun arzon model, port uchun kuchli model.** Rejaga model kerak emas. Port uchun istalgan agent buyrug'ini bering: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agentlar.** `oxidise setup` uni Claude Code, Codex, Cursor, Gemini CLI va OpenCode'ga qo'shadi. Har qanday boshqa MCP mijozi `oxidise mcp` ni ishga tushira oladi, skill esa `npx skills add piyushdotcomm/oxidise` orqali alohida ham o'rnatiladi ([o'rnatish](install.md) bo'limiga qarang).

## Shopify buni qanday qildi

Shopify o'zining Storefront Renderer'ini taxminan 90 kunda, Black Friday'ga ulgurib, Ruby'dan Rust'ga qayta yozdi. Rust'ni agentlar yozdi, Ruby xatti-harakatining saqlangan namunalari (ular buni spec deb ataydi) har bir o'zgarishni baholadi: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, 2026-yil dekabr). Maqoladagi raqamlar:

- birinchi kuni 20 ta spec o'tdi, oxirida 34,000 dan ortiq;
- Black Friday'gacha 20,000 ga yaqin PR merge qilindi;
- Ruby'ga nisbatan CPU'ning yarmi va median javob vaqtining yarmi, serverning median javob vaqti 48% ga kamaydi;
- Black Friday va Cyber Monday'ning besh kunida taxminan 350 milliard so'rov, birorta ham incident'siz.

Shopify Oxidise'dan foydalanmagan. Bu xuddi shu yondashuv, sizning ilovangiz uchun tayyorlangan: yozib olingan case'lar spec'lardir, `diff`, `gate` va `app replay` har bir o'zgarishni lokal baholaydi, `fuzz --keep`, `shadow` va `app shadow --keep` hech kim yozmagan case'larni topadi, front door esa kill switch bilan bir vaqtda bitta birlikni ko'chiradi. Ularning maqolasi nimani o'rgatadi va har bir qismni qaysi buyruq bajaradi: [porting qo'llanmasi](porting-guide.md) va [rollout](rollout.md).

## Tillar

| Til | Maqomi | Nimada tekshirilgan |
| --- | --- | --- |
| TypeScript/JavaScript | Tasdiqlangan | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Tasdiqlangan | CPython'ning `colorsys` moduli (2,400/2,400 holat) |
| Go | Tasdiqlangan | Go'ning `path` paketi (2,642/2,642) |
| Ruby | Tasdiqlangan | Ruby 3.3 dagi `shellwords` (1,617/1,617) |
| Java | Tasdiqlangan | Fasad ortidagi JDK 21 (4,492/4,492) |
| C | Tasdiqlangan | ffmpeg'ning libavutil'i, glibc |
| C# | Tasdiqlangan | Google.Protobuf (2,941/2,941) |
| PHP | Tasdiqlangan | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Sinalgan | ushbu repozitoriyning fixture'lari; bitta televizordagi Android, 291 holatdan 279 tasi mos keldi, 12 tasi hali tekshirilmagan |
| PowerShell | Sinalgan | ushbu repozitoriyning fixture'lari |
| Swift | Sinalgan | ushbu repozitoriyning fixture'lari |

**Tasdiqlangan** boshqa birov yozgan haqiqiy kodda boshidan oxirigacha portlangan degani; **Sinalgan** ushbu repozitoriyning fixture'lardagi testlari bilan qamrab olingan degani. Har bir ishga tushirish, sanalari va qanday tekshirilgani bilan: [STATUS.md](STATUS.md).

## Buyruqlar

| Buyruq | Nima qiladi |
| --- | --- |
| `oxidise go -- <workload>` | Profillaydi, eng qaynoq funksiya uchun ko'prik quradi, uni yozib oladi, portni agentingizga beradi, gate orqali o'tkazadi, yoqadi |
| `oxidise analyze <repo>` | Tartiblangan migratsiya rejasi: birliklar, tayyorlik, xavflar, bog'liqliklar |
| `oxidise profile <repo> -- <workload>` | Real yuklama ostida nima eng qaynoq, nimani portlash yoki guruhlash kerak |
| `oxidise bridge <repo> <unit>` | Bitta birlik uchun bog'lamalari bor Rust crate, stub'lar `src/port.rs` ichida |
| `oxidise record <crate>` | Asl dastur nima qaytarishi, nima tashlashi va nima chop etishini yozib oladi (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Klass yetadigan har bir holat, har biri eng qisqa chaqiruvlar ketma-ketligi bilan (`--dot` grafikni chizadi) |
| `oxidise diff <crate>` | Yozib olingan har bir holatni Rust moduliga qarshi qayta ishga tushiradi |
| `oxidise bench <crate>` | Yozib olingan holatlarda asl dastur va Rust vaqtini o'lchaydi, ko'prik bilan birga |
| `oxidise fuzz <crate>` | Ikkala tomonga yangi kirish ma'lumotlari: yozuv qamramagan narsalar |
| `oxidise gate <crate>` | Tayyorlikning ta'rifi |
| `oxidise selftest` | Vaqtinchalik papkaga noto‘g‘ri portlar qo‘yadi va `diff` hamda `gate` har birini rad etishini tekshiradi |
| `oxidise enable` / `disable <crate>` | Chaqiruvchilarni Rust'ga o'tkazadi yoki qaytaradi |
| `oxidise report <crate>` | `REPORT.md` va pull request uchun karta |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Butun CLI yoki serverni portlaydi |
| `oxidise obligations <repo>` | Asl dastur taklif qiladigan narsalar, `--check` bilan esa `app lift` oldida hali nima to'siq bo'lib turgani |
| `oxidise result <id>` | To'liq berish uchun juda katta natijaning bir qismini o'qiydi (`--detail summary` yoki `auto` uni saqlaydi): JSON pointer, `--match` va sahifalar bilan |
| `oxidise rules <repo> --add "<rule>"` | Siz tuzatgan xatti-harakat, keyingi har bir port saqlaydi |
| `oxidise map <repo>` | Har bir birlik, uning crate'i, holatlari va oxirgi diff |
| `oxidise cases <crate>` | Har bir funksiya bo‘yicha: holatlar, xato tashlaganlar ulushi, eng ko‘p uchraydigan xatolar; `--stats` har bir argument va natija bo‘yicha qiymat turlarini qo‘shadi; `--minimize` yangi hech narsa qo‘shmaydigan holatlarni sanab beradi |
| `oxidise log <repo>` | Har bir yoqish yoki o'chirish, har bir wire, lift va gate natijasi, `rust/audit.jsonl` ichidan |
| `oxidise setup` / `doctor` / `mcp` | Agentlar uchun o'rnatish, runtime'larni tekshirish, MCP server |

## Litsenziya

[MIT](../LICENSE-MIT) © Oxidise contributors. Repozitoriyingizdagi portlar va generatsiya qilingan kod sizniki.
