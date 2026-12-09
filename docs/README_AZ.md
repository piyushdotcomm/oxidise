<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="oxidise xərçəngi">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Tətbiqinizi Rust-da yenidən yazın və onun hələ də eyni davrandığını sübut edin.
</p>

<p align="center"><b>Sənədlər:</b> <a href="https://oxidise.dev/az">https://oxidise.dev/az</a></p>

<p align="center"><a href="translations.md">🌐 Digər dillər</a></p>

<p align="center"><sub>Bu tərcümə icma tərəfindən dəstəklənir və <a href="../README.md">ingiliscə README</a>-dən geri qala bilər.</sub></p>

## Sürətli başlanğıc

Bunu kodlaşdırma agentinizə yapışdırın:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Ya da özünüz quraşdırın:

```sh
cargo install oxidise   # və ya: npm install -g oxidise
oxidise setup           # onu Claude Code, Codex, Cursor, Gemini CLI və OpenCode-a əlavə edir
oxidise doctor          # orijinalınızın ehtiyac duyduğu runtime-ları yoxlayır, hər biri üçün həll yolu ilə
```

Ya da paket meneceri ilə (`.deb` hər buraxılışa əlavə olunur; ətraflı: [quraşdırma](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Qeydə alma orijinalın real kodunu işə salır. Surət üzərində işləyin və serveri test verilənlər bazasına yönəldin.
> `record --sandbox` və `app record --sandbox` onu şəbəkəsiz, repozitoriya yalnız oxunan rejimdə və CPU limiti ilə işə salır (macOS-da sandbox-exec, Linux-da bubblewrap; `doctor` onun olub-olmadığını yoxlayır). macOS-da yaddaş limiti yoxdur, Linux yolu isə hələ sınanmayıb (bax: [STATUS.md](STATUS.md)).

> [!TIP]
> **Agentlər:** quraşdırma addımları, bütün əmrlər və portlama axını üçün [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) faylını oxuyun.

## Necə işləyir

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/az-dark.svg">
    <img src="assets/how-it-works/az-light.svg" width="880" alt="analyze nəyin portlanacağını planlaşdırır; oxidise go körpü qurur, qeydə alır, portu agentinizə yazdırır və gate-dən keçirir, qeydə alınmış hər hal uyğun gələnə qədər təkrarlayır; sonra enable çağıranları Rust-a keçirir">
  </picture>
</p>

**Nə hazır sayılır.** Testləriniz yox, davranış. `record` orijinalı yaradılmış və verilmiş girişlərlə işə salır və hər çağırışın qaytardığını, atdığını və çap etdiyini saxlayır. Port `gate` keçəndə hazırdır: qeydə alınmış hər hal uyğun gəlir (xəta tipləri daxil), fmt, clippy, `cargo test`, `unsafe` yoxlaması, stub yoxlaması və porta yapışdırılmış qeydə alınmış cavabların yoxlaması da keçir. Xəta mesajları defolt olaraq nəzərə alınmır. `record --messages` onları sonrakı hər `diff` və `gate`-də müqayisə edir. Go və Swift, Swift trap-ları istisna olmaqla, mesajları `--messages` ilə də, onsuz da müqayisə edir. Öz testləriniz də işləyir.

**Sübut deyil.** Oxidise port-un işlətdiyi hallarda orijinal proqramla eyni olduğunu yoxlayır. [Anneal](https://github.com/google/anneal) isə Rust kodunu spesifikasiyaya qarşı sübut edir, məsələn `unsafe` kodunda qeyri-müəyyən davranış olmadığını. `unsafe` saxlayan port hər ikisindən istifadə edə bilər: Anneal quraşdırılanda `gate` onu işə salır və `anneal` sətri çap edir.

**Testləriniz hallara çevrilir.** `record --from-tests -- npx jest` (və ya `pytest`) orijinalın öz test dəstini işə salır və onun vahidə etdiyi hər çağırışı qeydə alır. `--pin-clock` hər iki tərəfdə saatı və təsadüfi ədədləri sabitləyir ki, tarixdən asılı kod da uyğun gələ bilsin.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Bütöv tətbiqin portlanması: analyze onu planlayır, qərarları siz verirsiniz, app record onun real davranışını qeydə alır, front door Rust-ı orijinalın önündə işlədir, vahidlər heç nə orijinala qayıtmayana qədər bir-bir köçürülür, sonra lift təmiz Rust tətbiqi qoyur">
  </picture>
</p>

**Bütöv tətbiqlər: CLI-lar və serverlər.** `app record` CLI-ı (çıxış kodu, stdout, stderr, yazılan fayllar) və ya `--http` ilə serverin hər sorğuya cavablarını qeydə alır. `app front-door` `rust/app` yaradır: giriş nöqtəsini öz üzərinə götürən və hələ portlanmamış hər şeyi orijinala ötürən Rust binary-si. `app wire` vahidləri bir-bir köçürür, `app replay` fallback nisbəti sıfıra enərkən 100%-də qalmalıdır, `app lift` isə təmiz Rust tətbiqi qoyur.

**Yan təsirlər də sayılır.** Webhook-u və ya e-poçtu göndərməyi unudan port uğursuz olmalıdır. `app record --effects http,smtp` (və ya `--effect-env WEBHOOK_URL=http-url`) tətbiqi hər çıxan çağırışı və məktubu qeydə alan yerli əvəzedicilərə yönəldir, `--db-dump "sqlite3 app.db .dump"` isə hər sorğudan sonra verilənlər bazasını qeydə alır; replay portun da eyni şeyi etdiyini yoxlayır.

**`app lift` nəyi gözləyir.** `oxidise obligations <repo>` orijinalın təqdim etdiklərini sadalayır (export-lar, əmrlər, flag-lar, route-lar, mühit dəyişənləri, onun qəsdən uğursuz olduğu yerlər), `--evidence` isə hər bəndi onu işlədən qeydə alınmış hallara bağlayır. `obligations --check` `app lift` qarşısında hələ nəyin maneə olduğunu deyir: heç bir halın işlətmədiyi bənd, heç kimin təsdiqləmədiyi ailə, `...` sətri olan gözlənilən fayl, front door-un etdiyi və heç bir halın izah etmədiyi fallback. Yalnız export-ları tam sadalamaq olar; qalanı detektorların tanıdıqlarıdır və onu insan təsdiqləyir (`obligations attest`) və ya bəndi səbəb göstərərək istisna edir (`obligations waive`); hər qərar bir ADR yazır. MCP server `obligations`, `obligations_check` və `obligations_fallbacks` təqdim edir; ilk ikisi yalnız oxuyur, üçüncüsü yalnız `write` və ya `inputs` verildikdə yazır, heç biri isə istisna etmir, təsdiqləmir və ya halı öhdəliyə bağlamır: qərar vermək sizə qalır. Əvvəlki buraxılışla edilmiş port növbəti `app lift` zamanı `obligations <repo> --check` heç nə sadalamayana qədər dayanır.

**Orijinal dəyişməyə davam edir?** `app drift` orijinalı onun qeydinə qarşı yenidən işə salır və indi fərqli cavab verənləri sadalayır, [GitHub Action](install.md#in-ci) isə hər push-da `gate` işlədir.

**Qərarları siz verirsiniz.** Portun davranışını düzəldəndə `rules --add "<rule>"` onu saxlayır və sonrakı hər agent sorğusu onu daxil edir. oxidise-in yazdığı hər şey `<repo>/rust/` içindədir.

**Hesabat və ya miqrasiya, seçim sizindir.** `analyze` və `profile` yalnız hesabat verir: nəyin portlanacağına dair sıralanmış plan və real yük altında nəyin isti olduğu. Bunlar adi əmrlərdir, ona görə hesabat heç bir token xərcləmir. `go` bir vahidi köçürür: ən isti funksiya üçün körpü qurur, onu qeydə alır, portu agentinizə verir, sonra yığır, müqayisə edir və `gate`-dən keçirir, yalnız hər şey uyğun gələndə onu işə salır. `go` üçün `profile` lazımdır, ona görə o, TS/JS, Python, Go, Ruby və Java üçün işləyir; TS/JS və Python-da vahidi yerindəcə işə salır (`disable` onu yenidən söndürür), digərlərində isə `gate` və `bench`-dən sonra dayanır. PowerShell vahidləri `bridge`, `record`, `diff`, `gate` və `enable` addımlarından əl ilə keçir: `profile` PowerShell-i işə salmır.

**Bir icra nə qədər çəkir.** Bir `go` icrası bir vahidi portlayır, ən çox `--rounds` agent növbəsi ilə (standart olaraq 3): biri port üçün, sonra hər uğursuz diff və ya gate üçün bir. Bütöv tətbiq hər vahid üçün bir icradır, ona görə istənilən birindən sonra dayana bilərsiniz.

**Plan üçün ucuz model, port üçün güclü model.** Plan üçün model lazım deyil. Port üçün istənilən agent əmrini ötürün: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agentlər.** `oxidise setup` onu Claude Code, Codex, Cursor, Gemini CLI və OpenCode-a əlavə edir. İstənilən digər MCP müştərisi `oxidise mcp` işlədə bilər, skill isə `npx skills add piyushdotcomm/oxidise` ilə ayrıca da quraşdırılır ([quraşdırma](install.md) bölməsinə baxın).

## Shopify bunu necə etdi

Shopify Storefront Renderer-ini təxminən 90 gündə, Black Friday-ə çatdıraraq, Ruby-dən Rust-a yenidən yazdı. Rust-ı agentlər yazdı, Ruby davranışının saxlanmış nümunələri (onlar bunlara spec deyir) hər dəyişikliyi qiymətləndirdi: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, dekabr 2026). Məqalədəki rəqəmlər:

- ilk gün 20 spec keçdi, sonda 34,000-dən çox;
- Black Friday-ə qədər 20,000-ə yaxın PR merge edildi;
- Ruby ilə müqayisədə yarı CPU və yarı median cavab müddəti, median server cavab müddəti 48% azaldı;
- Black Friday və Cyber Monday-in beş günündə təxminən 350 milyard sorğu, bir dənə də incident olmadan.

Shopify Oxidise istifadə etməyib. Bu, eyni yanaşmadır, sizin tətbiqiniz üçün hazırlanmış formada: qeydə alınmış case-lər spec-lərdir, `diff`, `gate` və `app replay` hər dəyişikliyi lokal qiymətləndirir, `fuzz --keep`, `shadow` və `app shadow --keep` heç kimin yazmadığı case-ləri tapır, front door isə kill switch ilə hər dəfə bir vahidi köçürür. Onların yazısının öyrətdikləri və hər hissəni hansı əmrin etdiyi: [porting bələdçisi](porting-guide.md) və [rollout](rollout.md).

## Dillər

| Dil | Status | Harada yoxlanılıb |
| --- | --- | --- |
| TypeScript/JavaScript | Təsdiqlənib | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Təsdiqlənib | CPython-un `colorsys` modulu (2,400/2,400 hal) |
| Go | Təsdiqlənib | Go-nun `path` paketi (2,642/2,642) |
| Ruby | Təsdiqlənib | Ruby 3.3-dən `shellwords` (1,617/1,617) |
| Java | Təsdiqlənib | Fasad arxasında JDK 21 (4,492/4,492) |
| C | Təsdiqlənib | ffmpeg-in libavutil-i, glibc |
| C# | Təsdiqlənib | Google.Protobuf (2,941/2,941) |
| PHP | Təsdiqlənib | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Test edilib | bu repozitoriyanın fixture-ləri; bir televizorda Android, 291 haldan 279-u uyğun gəldi, 12-si hələ araşdırılmayıb |
| PowerShell | Test edilib | bu repozitoriyanın fixture-ləri |
| Swift | Test edilib | bu repozitoriyanın fixture-ləri |

**Təsdiqlənib** başqasının yazdığı real kod üzərində başdan-sona portlanıb deməkdir; **Test edilib** bu repozitoriyanın fixture-lər üzərindəki testləri ilə əhatə olunub deməkdir. Hər icra, tarixləri və necə yoxlandığı ilə: [STATUS.md](STATUS.md).

## Əmrlər

| Əmr | Nə edir |
| --- | --- |
| `oxidise go -- <workload>` | Profil çıxarır, ən isti funksiya üçün körpü qurur, onu qeydə alır, portu agentinizə verir, gate-dən keçirir, işə salır |
| `oxidise analyze <repo>` | Sıralanmış miqrasiya planı: vahidlər, hazırlıq, risklər, asılılıqlar |
| `oxidise profile <repo> -- <workload>` | Real yük altında nəyin isti olduğu, nəyin portlanacağı və ya qruplaşdırılacağı |
| `oxidise bridge <repo> <unit>` | Bir vahid üçün binding-ləri olan Rust crate-i, stub-lar `src/port.rs` içində |
| `oxidise record <crate>` | Orijinalın qaytardığını, atdığını və çap etdiyini qeydə alır (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Sinfin çatdığı hər vəziyyət, hər biri ən qısa çağırış ardıcıllığı ilə (`--dot` qrafiki çəkir) |
| `oxidise diff <crate>` | Qeydə alınmış hər halı Rust moduluna qarşı yenidən işə salır |
| `oxidise bench <crate>` | Orijinalı və Rust-ı qeydə alınmış hallarda ölçür, körpü daxil |
| `oxidise fuzz <crate>` | Hər iki tərəfdən yeni girişlər: qeydin əhatə etmədiyi |
| `oxidise gate <crate>` | Hazır sayılmanın tərifi |
| `oxidise selftest` | Müvəqqəti qovluğa səhv portlar qoyur və `diff` ilə `gate`-in hər birini rədd etdiyini yoxlayır |
| `oxidise enable` / `disable <crate>` | Çağıranları Rust-a keçirir, ya da geri qaytarır |
| `oxidise report <crate>` | `REPORT.md` və pull request üçün kart |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Bütöv CLI və ya serveri portlayır |
| `oxidise obligations <repo>` | Orijinalın təqdim etdiklərini, `--check` ilə isə `app lift` qarşısında hələ nəyin maneə olduğunu sadalayır |
| `oxidise result <id>` | Tam verilə bilməyəcək qədər böyük nəticənin bir hissəsini oxuyur (`--detail summary` və ya `auto` onu saxlayır): JSON pointer, `--match` və səhifələrlə |
| `oxidise rules <repo> --add "<rule>"` | Düzəltdiyiniz davranış, sonrakı hər port tərəfindən saxlanılır |
| `oxidise map <repo>` | Hər vahid, onun crate-i, halları və son diff-i |
| `oxidise cases <crate>` | Hər funksiya üzrə: hallar, xəta atanların payı, ən çox rast gəlinən xətalar; `--stats` hər arqument və nəticə üçün dəyər növlərini əlavə edir; `--minimize` yeni heç nə əlavə etməyən halları sadalayır |
| `oxidise log <repo>` | Hər işə salma və ya söndürmə, hər wire, lift və gate nəticəsi, `rust/audit.jsonl`-dən |
| `oxidise setup` / `doctor` / `mcp` | Agentlər üçün quraşdırma, runtime yoxlaması, MCP server |

## Lisenziya

[MIT](../LICENSE-MIT) © Oxidise contributors. Repozitoriyanızdakı portlar və yaradılmış kod sizindir.
