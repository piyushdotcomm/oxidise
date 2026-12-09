<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="خرچنگ oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<div dir="rtl">

<p align="center">
برنامه‌تان را به Rust بازنویسی کنید و ثابت کنید که هنوز دقیقاً مثل قبل رفتار می‌کند.
</p>

<p align="center"><b>مستندات:</b> <a href="https://oxidise.dev/fa">https://oxidise.dev/fa</a></p>

<p align="center"><a href="translations.md">🌐 زبان‌های دیگر</a></p>

<p align="center"><sub>این ترجمه را جامعه نگهداری می‌کند و ممکن است از <a href="../README.md">README انگلیسی</a> عقب بماند.</sub></p>

## حامیان

## شروع سریع

این را در ایجنت برنامه‌نویسی خود بچسبانید:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

یا خودتان نصبش کنید:

```sh
cargo install oxidise   # یا: npm install -g oxidise
oxidise setup           # آن را به Claude Code، Codex، Cursor، Gemini CLI و OpenCode اضافه می‌کند
oxidise doctor          # محیط‌های اجرایی موردنیاز نسخهٔ اصلی شما را بررسی می‌کند، با راه‌حل هر کدام
```

یا با یک مدیر بسته (فایل `.deb` به هر انتشار پیوست است؛ جزئیات در [نصب](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> ضبط، کد واقعی نسخهٔ اصلی را اجرا می‌کند. روی یک کپی کار کنید، و سرور را به یک پایگاه دادهٔ آزمایشی وصل کنید.
> `record --sandbox` و `app record --sandbox` آن را بدون شبکه، با مخزن فقط‌خواندنی و با محدودیت CPU اجرا می‌کنند (sandbox-exec روی macOS، bubblewrap روی Linux؛ `doctor` وجود آن را بررسی می‌کند). روی macOS محدودیت حافظه وجود ندارد و مسیر Linux هنوز اجرا نشده است (نگاه کنید به [STATUS.md](STATUS.md)).

> **ایجنت‌ها:** برای مراحل نصب، همهٔ دستورها و روند پورت، [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) را بخوانید.

## چطور کار می‌کند

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/fa-dark.svg">
    <img src="assets/how-it-works/fa-light.svg" width="880" alt="analyze برنامه می‌ریزد چه چیزی پورت شود؛ oxidise go پل می‌سازد، ضبط می‌کند، پورت را به ایجنت شما می‌سپارد و از gate می‌گذراند، و تا وقتی همهٔ موردهای ضبط‌شده مطابقت کنند تکرار می‌کند؛ سپس enable فراخوانی‌ها را به Rust می‌برد">
  </picture>
</p>

**چه چیزی تمام‌شده حساب می‌شود.** رفتار، نه تست‌های شما. `record` نسخهٔ اصلی را روی ورودی‌های تولیدشده و داده‌شده اجرا می‌کند و آنچه هر فراخوانی برمی‌گرداند، پرتاب می‌کند و چاپ می‌کند را ذخیره می‌کند. پورت وقتی تمام است که `gate` پاس شود: همهٔ موردهای ضبط‌شده مطابقت دارند (از جمله نوع خطاها)، و fmt، clippy، `cargo test`، بررسی `unsafe`، بررسی stub و بررسی پاسخ‌های ضبط‌شده‌ای که در پورت چسبانده شده‌اند همگی پاس می‌شوند. پیام‌های خطا به‌طور پیش‌فرض نادیده گرفته می‌شوند. `record --messages` آن‌ها را در هر `diff` و `gate` بعدی مقایسه می‌کند. Go و Swift پیام‌ها را با `--messages` یا بدون آن مقایسه می‌کنند، به‌جز trapهای Swift. تست‌های خودتان هم اجرا می‌شوند.

**اثبات نیست.** Oxidise بررسی می‌کند که port در حالت‌هایی که اجرا کرده با برنامه اصلی یکسان است. [Anneal](https://github.com/google/anneal) کد Rust را در برابر یک مشخصه اثبات می‌کند، مثلاً اینکه کد `unsafe` رفتار تعریف‌نشده ندارد. portی که `unsafe` را نگه می‌دارد می‌تواند هر دو را داشته باشد: وقتی Anneal نصب باشد، `gate` آن را اجرا می‌کند و یک خط `anneal` چاپ می‌کند.

**تست‌های شما به مورد تبدیل می‌شوند.** `record --from-tests -- npx jest` (یا `pytest`) مجموعهٔ تست خود نسخهٔ اصلی را اجرا می‌کند و هر فراخوانی‌ای را که به واحد می‌زند ضبط می‌کند. `--pin-clock` ساعت و اعداد تصادفی را در هر دو طرف ثابت می‌کند، تا کدی که به تاریخ وابسته است هم بتواند مطابقت داشته باشد.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="پورت یک برنامهٔ کامل: analyze برنامه‌ریزی می‌کند، تصمیم‌ها با شماست، app record رفتار واقعی آن را ضبط می‌کند، front door کد Rust را جلوی نسخهٔ اصلی اجرا می‌کند، واحدها یکی‌یکی منتقل می‌شوند تا هیچ چیز به نسخهٔ اصلی برنگردد، سپس lift یک برنامهٔ خالص Rust باقی می‌گذارد">
  </picture>
</p>

**کل برنامه‌ها: CLIها و سرورها.** `app record` یک CLI را ضبط می‌کند (کد خروج، stdout، stderr، فایل‌های نوشته‌شده) یا، با `--http`، پاسخ‌های یک سرور به هر درخواست را. `app front-door` پوشهٔ `rust/app` را می‌سازد، یک باینری Rust که نقطهٔ ورود را در دست می‌گیرد و هر چیزی را که هنوز پورت نشده به نسخهٔ اصلی می‌سپارد. `app wire` واحدها را یکی‌یکی منتقل می‌کند، `app replay` باید در 100% بماند در حالی که نرخ fallback به صفر می‌رسد، و `app lift` یک برنامهٔ خالص Rust باقی می‌گذارد.

**اثرهای جانبی هم حساب می‌شوند.** پورتی که فراموش کند webhook یا ایمیل را بفرستد باید شکست بخورد. `app record --effects http,smtp` (یا `--effect-env WEBHOOK_URL=http-url`) برنامه را به جایگزین‌های محلی‌ای هدایت می‌کند که هر فراخوانی و ایمیل خروجی را ضبط می‌کنند، و `--db-dump "sqlite3 app.db .dump"` پایگاه داده را پس از هر درخواست ضبط می‌کند؛ replay بررسی می‌کند که پورت هم همین کار را بکند.

**`app lift` منتظر چه چیزی است.** `oxidise obligations <repo>` آنچه را نسخهٔ اصلی ارائه می‌دهد فهرست می‌کند (exportها، فرمان‌ها، flagها، مسیرها، متغیرهای محیطی، جاهایی که عمداً شکست می‌خورد)، و `--evidence` هر آیتم را به موردهای ضبط‌شده‌ای که آن را اجرا می‌کنند پیوند می‌دهد. `obligations --check` می‌گوید هنوز چه چیزی جلوی `app lift` را گرفته است: آیتمی که هیچ موردی آن را اجرا نمی‌کند، خانواده‌ای که هیچ‌کس تأییدش نکرده، فایل مورد انتظاری با یک خط `...`، یک fallback که front door انجام داده و هیچ موردی توضیحش نمی‌دهد. فقط exportها را می‌شود کامل فهرست کرد؛ بقیه چیزی است که آشکارسازها تشخیص می‌دهند، و یک انسان آن را تأیید می‌کند (`obligations attest`) یا آیتمی را با ذکر دلیل معاف می‌کند (`obligations waive`)؛ هر تصمیم یک ADR می‌نویسد. سرور MCP ابزارهای `obligations`، `obligations_check` و `obligations_fallbacks` را ارائه می‌دهد؛ دو تای اول فقط می‌خوانند، سومی فقط وقتی `write` یا `inputs` به آن داده شود می‌نویسد، و هیچ‌کدام معاف نمی‌کند، تأیید نمی‌کند یا موردی را به یک تعهد گره نمی‌زند: تصمیم با شماست. پورتی که با یک انتشار قبلی ساخته شده، در `app lift` بعدی‌اش متوقف می‌شود تا وقتی که `obligations <repo> --check` هیچ چیزی فهرست نکند.

**نسخهٔ اصلی مدام تغییر می‌کند؟** `app drift` نسخهٔ اصلی را در برابر ضبط خودش دوباره اجرا می‌کند و آنچه را اکنون پاسخ متفاوتی می‌دهد فهرست می‌کند، و [GitHub Action](install.md#in-ci) در هر push، `gate` را اجرا می‌کند.

**تصمیم با شماست.** وقتی رفتار پورت را اصلاح می‌کنید، `rules --add "<rule>"` آن را نگه می‌دارد، و هر پرامپت بعدی ایجنت آن را شامل می‌شود. هر چیزی که oxidise می‌نویسد در `<repo>/rust/` قرار دارد.

**گزارش یا مهاجرت، انتخاب با شماست.** `analyze` و `profile` فقط گزارش می‌دهند: یک برنامهٔ رتبه‌بندی‌شده از اینکه چه چیزی را پورت کنید، و اینکه زیر بار کاری واقعی چه بخشی داغ است. این‌ها دستورهای ساده‌اند، پس گزارش هیچ توکنی مصرف نمی‌کند. `go` یک واحد را مهاجرت می‌دهد: برای داغ‌ترین تابع پل می‌سازد، آن را ضبط می‌کند، پورت را به ایجنت شما می‌سپارد، سپس آن را build می‌کند، diff می‌گیرد و از `gate` می‌گذراند، و فقط وقتی همه چیز مطابقت داشت آن را روشن می‌کند. `go` به `profile` نیاز دارد، پس برای TS/JS، Python، Go، Ruby و Java اجرا می‌شود؛ در TS/JS و Python واحد را درجا روشن می‌کند (`disable` دوباره خاموشش می‌کند) و برای بقیه پس از `gate` و `bench` متوقف می‌شود. واحدهای PowerShell به‌صورت دستی از `bridge`، `record`، `diff`، `gate` و `enable` می‌گذرند: `profile` PowerShell را اجرا نمی‌کند.

**هر اجرا چقدر طول می‌کشد.** هر اجرای `go` یک واحد را پورت می‌کند، با حداکثر `--rounds` نوبت ایجنت (پیش‌فرض 3): یکی برای پورت، سپس یکی به ازای هر diff یا gate ناموفق. کل برنامه یعنی یک اجرا برای هر واحد، پس می‌توانید بعد از هر کدام متوقف شوید.

**مدل ارزان برای برنامه، مدل قوی برای پورت.** برنامه به مدل نیازی ندارد. برای پورت، هر دستور ایجنتی را بدهید: `oxidise go --agent "claude --model <model>" -- <workload>`.

**ایجنت‌ها.** `oxidise setup` آن را به Claude Code، Codex، Cursor، Gemini CLI و OpenCode اضافه می‌کند. هر کلاینت MCP دیگری می‌تواند `oxidise mcp` را اجرا کند، و اسکیل هم به‌تنهایی با `npx skills add piyushdotcomm/oxidise` نصب می‌شود ([نصب](install.md) را ببینید).

## Shopify چطور این کار را کرد

Shopify رندرکنندهٔ فروشگاه خود (Storefront Renderer) را در حدود 90 روز، به‌موقع برای Black Friday، از Ruby به Rust بازنویسی کرد. کد Rust را ایجنت‌ها نوشتند و نمونه‌های ذخیره‌شده از رفتار Ruby (که خودشان spec می‌نامند) دربارهٔ هر تغییر داوری کردند: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel، دسامبر 2026). با اعداد خود مقاله:

- 20 spec در روز اول پاس شد و در پایان بیش از 34,000؛
- نزدیک به 20,000 PR تا Black Friday merge شد؛
- نصف CPU و نصف زمان پاسخ میانه نسبت به Ruby، و زمان پاسخ میانهٔ سرور 48% کاهش یافت؛
- حدود 350 میلیارد درخواست در پنج روز Black Friday و Cyber Monday، بدون حتی یک incident.

Shopify از Oxidise استفاده نکرد. این همان رویکرد است، بسته‌بندی‌شده برای اپ شما: case‌های ضبط‌شده همان spec‌ها هستند، `diff`، `gate` و `app replay` هر تغییر را به‌صورت محلی داوری می‌کنند، `fuzz --keep`، `shadow` و `app shadow --keep` case‌هایی را پیدا می‌کنند که کسی ننوشته، و front door هر بار یک واحد را با یک kill switch جابه‌جا می‌کند. آنچه نوشتهٔ آن‌ها یاد می‌دهد و اینکه هر بخش را کدام فرمان انجام می‌دهد: [راهنمای porting](porting-guide.md) و [rollout](rollout.md).

## زبان‌ها

| زبان | وضعیت | بررسی‌شده روی |
| --- | --- | --- |
| TypeScript/JavaScript | تأییدشده | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | تأییدشده | `colorsys` از CPython (2,400/2,400 مورد) |
| Go | تأییدشده | `path` از Go (2,642/2,642) |
| Ruby | تأییدشده | `shellwords` از Ruby 3.3 (1,617/1,617) |
| Java | تأییدشده | JDK 21 پشت یک facade (4,492/4,492) |
| C | تأییدشده | libavutil از ffmpeg، glibc |
| C# | تأییدشده | Google.Protobuf (2,941/2,941) |
| PHP | تأییدشده | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | آزموده | fixtureهای همین مخزن؛ Android روی یک تلویزیون، 279 از 291 مورد مطابقت داشتند و 12 مورد هنوز بررسی نشده‌اند |
| PowerShell | آزموده | fixtureهای همین مخزن |
| Swift | آزموده | fixtureهای همین مخزن |

**تأییدشده** یعنی روی کد واقعی‌ای که کس دیگری نوشته، از ابتدا تا انتها پورت شده است؛ **آزموده** یعنی تست‌های همین مخزن روی fixtureها آن را پوشش می‌دهند. همهٔ اجراها، با تاریخ و روش بررسی: [STATUS.md](STATUS.md).

## دستورها

| دستور | چه می‌کند |
| --- | --- |
| `oxidise go -- <workload>` | پروفایل می‌گیرد، برای داغ‌ترین تابع پل می‌سازد، آن را ضبط می‌کند، پورت را به ایجنت شما می‌سپارد، از gate می‌گذراند، روشنش می‌کند |
| `oxidise analyze <repo>` | برنامهٔ مهاجرت رتبه‌بندی‌شده: واحدها، آمادگی، ریسک‌ها، وابستگی‌ها |
| `oxidise profile <repo> -- <workload>` | زیر بار کاری واقعی چه بخشی داغ است، و چه چیزی را پورت یا دسته‌ای کنید |
| `oxidise bridge <repo> <unit>` | یک crate در Rust با bindingهای یک واحد، و stubها در `src/port.rs` |
| `oxidise record <crate>` | آنچه نسخهٔ اصلی برمی‌گرداند، پرتاب می‌کند و چاپ می‌کند را ضبط می‌کند (`--inputs`، `--from-tests`، `--pin-clock`) |
| `oxidise explore <crate>` | هر حالتی که یک کلاس به آن می‌رسد، هر کدام با کوتاه‌ترین دنباله فراخوانی (`--dot` گراف را رسم می‌کند) |
| `oxidise diff <crate>` | هر مورد ضبط‌شده را در برابر ماژول Rust دوباره اجرا می‌کند |
| `oxidise bench <crate>` | زمان نسخهٔ اصلی و Rust را روی موردهای ضبط‌شده می‌سنجد، با احتساب پل |
| `oxidise fuzz <crate>` | ورودی‌های تازه از هر دو طرف: آنچه ضبط پوشش نداده |
| `oxidise gate <crate>` | تعریف تمام‌شده |
| `oxidise selftest` | پورت‌های اشتباه را در یک پوشه موقت می‌گذارد و بررسی می‌کند که `diff` و `gate` هر کدام را رد کنند |
| `oxidise enable` / `disable <crate>` | فراخواننده‌ها را به Rust می‌برد، یا برمی‌گرداند |
| `oxidise report <crate>` | `REPORT.md` و یک کارت برای pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | یک CLI یا سرور کامل را پورت می‌کند |
| `oxidise obligations <repo>` | آنچه نسخهٔ اصلی ارائه می‌دهد، و با `--check` آنچه هنوز جلوی `app lift` را گرفته است |
| `oxidise result <id>` | بخشی از نتیجه‌ای را می‌خواند که برای دادن یکجا بیش از حد بزرگ است (`--detail summary` یا `auto` آن را نگه می‌دارد)، با JSON pointer، `--match` و صفحه‌به‌صفحه |
| `oxidise rules <repo> --add "<rule>"` | رفتاری که اصلاح کرده‌اید، و هر پورت بعدی آن را حفظ می‌کند |
| `oxidise map <repo>` | هر واحد، crate آن، موردها و آخرین diff |
| `oxidise cases <crate>` | برای هر تابع: موردها، سهم موردهایی که خطا دادند، پرتکرارترین خطاها؛ `--stats` نوع مقدارها را برای هر آرگومان و نتیجه اضافه می‌کند؛ `--minimize` موردهایی را که چیز تازه‌ای اضافه نمی‌کنند فهرست می‌کند |
| `oxidise log <repo>` | هر روشن یا خاموش کردن، و هر نتیجهٔ wire، lift و gate، از `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | نصب برای ایجنت‌ها، بررسی محیط‌های اجرایی، سرور MCP |

## مجوز

[MIT](../LICENSE-MIT) © Oxidise contributors. انتقال‌ها و کد تولیدشده در
مخزن شما متعلق به شماست.

</div>
