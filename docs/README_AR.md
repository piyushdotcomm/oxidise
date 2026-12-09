<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="سلطعون oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<div dir="rtl">

<p align="center">
أعد كتابة تطبيقك بلغة Rust، وأثبت أنه ما زال يعمل بالطريقة نفسها.
</p>

<p align="center"><b>التوثيق:</b> <a href="https://oxidise.dev/ar">https://oxidise.dev/ar</a></p>

<p align="center"><a href="translations.md">🌐 لغات أخرى</a></p>

<p align="center"><sub>هذه الترجمة يحافظ عليها المجتمع، وقد تتأخر عن <a href="../README.md">README الإنجليزي</a>.</sub></p>

## الرعاة

## البدء السريع

الصق هذا في وكيل البرمجة لديك:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

أو ثبّته بنفسك:

```sh
cargo install oxidise   # أو: npm install -g oxidise
oxidise setup           # يضيفه إلى Claude Code وCodex وCursor وGemini CLI وOpenCode
oxidise doctor          # يفحص بيئات التشغيل التي يحتاجها الأصل، مع طريقة الإصلاح لكل منها
```

أو باستخدام مدير حزم (ملف `.deb` مرفق بكل إصدار؛ التفاصيل في [التثبيت](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> التسجيل يشغّل الشيفرة الحقيقية للأصل. اعمل على نسخة، ووجّه أي خادم إلى قاعدة بيانات اختبارية.
> يشغّله `record --sandbox` و`app record --sandbox` دون شبكة، مع مستودع للقراءة فقط وحدّ للمعالج (sandbox-exec على macOS، وbubblewrap على Linux؛ ويتحقق `doctor` من وجوده). لا يوجد حدّ للذاكرة على macOS، ولم يُشغَّل مسار Linux بعد (راجع [STATUS.md](STATUS.md)).

> **للوكلاء:** اقرأ [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) لخطوات التثبيت وكل الأوامر وسير عمل النقل.

## كيف يعمل

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/ar-dark.svg">
    <img src="assets/how-it-works/ar-light.svg" width="880" alt="يخطط analyze لما يجب نقله؛ ثم يبني oxidise go الجسر ويسجّل ويترك وكيلك ينقل ويمرّر النقل على gate، ويكرر ذلك حتى تتطابق كل حالة مسجّلة؛ ثم يحوّل enable الاستدعاءات إلى Rust">
  </picture>
</p>

**ما الذي يُعدّ منجزًا.** السلوك، لا اختباراتك. يشغّل `record` الأصل على مدخلات مولّدة ومعطاة، ويحفظ ما يعيده كل استدعاء وما يرميه وما يطبعه. يكتمل النقل عندما ينجح `gate`: تتطابق كل حالة مسجّلة (بما في ذلك أنواع الأخطاء)، وتنجح جميعها: fmt وclippy و`cargo test` وفحص `unsafe` وفحص البدائل الفارغة (stub) وفحص الإجابات المسجّلة الملصوقة في النقل. تُتجاهل رسائل الأخطاء افتراضيًا. يقارنها `record --messages` في كل `diff` و`gate` لاحق. تقارن Go وSwift الرسائل مع `--messages` أو بدونه، باستثناء أخطاء trap في Swift. وتُشغَّل اختباراتك أيضًا.

**ليس برهانًا.** يتحقق Oxidise من أن الـ port يطابق البرنامج الأصلي في الحالات التي شغّلها. أما [Anneal](https://github.com/google/anneal) فيثبت صحة كود Rust مقابل مواصفة، مثل خلو كود `unsafe` من السلوك غير المعرّف. يمكن للـ port الذي يُبقي على `unsafe` أن يحصل على الاثنين: عندما يكون Anneal مثبتًا، يشغّله `gate` ويطبع سطر `anneal`.

**اختباراتك تصبح حالات.** يشغّل `record --from-tests -- npx jest` (أو `pytest`) مجموعة اختبارات الأصل نفسه، ويسجّل كل استدعاء تجريه للوحدة. ويثبّت `--pin-clock` الساعة والأرقام العشوائية في الجانبين، حتى تتطابق الشيفرة التي تعتمد على التاريخ.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="نقل تطبيق كامل: يخطط له analyze، وتتخذ أنت القرارات، ويلتقط app record سلوكه الحقيقي، ويشغّل الباب الأمامي (front door) شيفرة Rust أمام الأصل، وتنتقل الوحدات واحدة تلو الأخرى حتى لا يعود شيء إلى الأصل، ثم يترك lift تطبيقًا مكتوبًا بـ Rust بالكامل">
  </picture>
</p>

**تطبيقات كاملة: أدوات CLI وخوادم.** يسجّل `app record` أداة CLI (رمز الخروج وstdout وstderr والملفات المكتوبة) أو، مع `--http`، إجابات الخادم عن كل طلب. ويُنشئ `app front-door` المجلد `rust/app`، وهو ملف تنفيذي بلغة Rust يتولى نقطة الدخول ويسلّم كل ما لم يُنقل بعد إلى الأصل. وينقل `app wire` الوحدات واحدة تلو الأخرى، ويجب أن يبقى `app replay` عند 100% بينما تنخفض نسبة الرجوع إلى الأصل (fallback) إلى الصفر، ويترك `app lift` تطبيقًا مكتوبًا بـ Rust بالكامل.

**الآثار الجانبية تُحتسب.** النقل الذي ينسى إرسال الـ webhook أو البريد الإلكتروني يجب أن يفشل. يوجّه `app record --effects http,smtp` (أو `--effect-env WEBHOOK_URL=http-url`) التطبيق إلى بدائل محلية تسجّل كل استدعاء ورسالة صادرة، ويسجّل `--db-dump "sqlite3 app.db .dump"` قاعدة البيانات بعد كل طلب؛ ثم تتحقق إعادة التشغيل (replay) من أن النقل يفعل الشيء نفسه.

**ما الذي ينتظره `app lift`.** يسرد `oxidise obligations <repo>` ما يقدّمه الأصل (العناصر المُصدَّرة، والأوامر، والخيارات، والمسارات، ومتغيرات البيئة، والمواضع التي يفشل فيها عن قصد)، ويربط `--evidence` كل عنصر بالحالات المسجّلة التي تختبره. ويبيّن `obligations --check` ما الذي لا يزال يمنع `app lift`: عنصر لا تختبره أي حالة، أو عائلة لم يشهد عليها أحد، أو ملف متوقَّع فيه سطر `...`، أو رجوع إلى الأصل (fallback) سلكه الباب الأمامي ولا تفسّره أي حالة. العناصر المُصدَّرة وحدها يمكن سردها بالكامل؛ أما الباقي فهو ما تتعرّف عليه أدوات الكشف، ويشهد عليه شخص (`obligations attest`) أو يُعفي عنصرًا منه مع ذكر السبب (`obligations waive`)؛ وكل قرار يكتب ADR. يقدّم خادم MCP الأدوات `obligations` و`obligations_check` و`obligations_fallbacks`؛ الأداتان الأوليان تقرآن فقط، والثالثة لا تكتب إلا إذا أُعطيت `write` أو `inputs`، ولا تُعفي أيٌّ منها ولا تشهد ولا تربط حالة بالتزام: القرار متروك لك. والنقل الذي أُنجز بإصدار سابق يتوقف عند `app lift` التالي حتى لا يسرد `obligations <repo> --check` شيئًا.

**الأصل لا يتوقف عن التغيّر؟** يعيد `app drift` تشغيل الأصل مقابل تسجيله ويعرض ما صار يجيب بشكل مختلف، و[GitHub Action](install.md#in-ci) يشغّل `gate` مع كل push.

**القرار لك.** عندما تصحّح سلوك النقل، يحتفظ به `rules --add "<rule>"`، ويتضمّنه كل موجّه (prompt) لاحق للوكيل. كل ما يكتبه oxidise موجود في `<repo>/rust/`.

**تقرير أو ترحيل، الخيار لك.** يكتفي `analyze` و`profile` بالتقرير: خطة مرتّبة لما يجب نقله، وما هو الأكثر استهلاكًا للوقت تحت حمل عمل حقيقي. إنهما أمران عاديان، فلا يكلّف التقرير أي رموز (tokens). أما `go` فيرحّل وحدة واحدة: يبني جسرًا لأكثر دالة استهلاكًا للوقت، ويسجّلها، ويسلّم النقل إلى وكيلك، ثم يُجمّعه ويقارنه ويمرّره على `gate`، ولا يفعّله إلا عندما يتطابق كل شيء. يحتاج `go` إلى `profile`، لذا يعمل مع TS/JS وPython وGo وRuby وJava؛ ويفعّل الوحدة في مكانها مع TS/JS وPython (و`disable` يوقفها من جديد)، ومع البقية يتوقف بعد `gate` و`bench`. أما وحدات PowerShell فتمرّ عبر `bridge` و`record` و`diff` و`gate` و`enable` يدويًا: فـ`profile` لا يشغّل PowerShell.

**كم يستغرق التشغيل.** تشغيل واحد لـ `go` ينقل وحدة واحدة، بحدّ أقصى `--rounds` من أدوار الوكيل (3 افتراضيًا): دور للنقل، ثم دور لكل diff أو gate يفشل. التطبيق كله تشغيل واحد لكل وحدة، فيمكنك التوقف بعد أيٍّ منها.

**نموذج رخيص للخطة، ونموذج قوي للنقل.** الخطة لا تحتاج إلى نموذج. للنقل، مرّر أي أمر وكيل: `oxidise go --agent "claude --model <model>" -- <workload>`.

**الوكلاء.** يضيفه `oxidise setup` إلى Claude Code وCodex وCursor وGemini CLI وOpenCode. ويمكن لأي عميل MCP آخر تشغيل `oxidise mcp`، وتُثبَّت المهارة أيضًا وحدها عبر `npx skills add piyushdotcomm/oxidise` (انظر [التثبيت](install.md)).

## كيف فعلتها Shopify

أعادت Shopify كتابة Storefront Renderer الخاص بها من Ruby إلى Rust في نحو 90 يومًا، في الوقت المناسب لـ Black Friday. كتب الوكلاء كود Rust، وحكمت أمثلة محفوظة لسلوك Ruby (يسمّونها spec) على كل تغيير: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel، ديسمبر 2026). بأرقام المقال:

- نجح 20 spec في اليوم الأول، وأكثر من 34,000 في النهاية؛
- دُمج ما يقارب 20,000 PR حتى Black Friday؛
- نصف استهلاك CPU ونصف زمن الاستجابة الوسيط مقارنةً بـ Ruby، وانخفض زمن استجابة الخادم الوسيط بنسبة 48%؛
- نحو 350 مليار طلب خلال أيام Black Friday وCyber Monday الخمسة، دون incident واحد.

لم تستخدم Shopify أداة Oxidise. إنه النهج نفسه، مُعدًّا لتطبيقك: الـ case المسجلة هي الـ spec، و`diff` و`gate` و`app replay` تحكم على كل تغيير محليًا، و`fuzz --keep` و`shadow` و`app shadow --keep` تجد الـ case التي لم يكتبها أحد، والـ front door ينقل وحدة واحدة في كل مرة مع kill switch. ما يعلّمه مقالهم، وأي أمر يقوم بكل جزء: [دليل الـ porting](porting-guide.md) و[rollout](rollout.md).

## اللغات

| اللغة | الحالة | فُحص على |
| --- | --- | --- |
| TypeScript/JavaScript | متحقَّق منه | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | متحقَّق منه | `colorsys` من CPython (2,400/2,400 حالة) |
| Go | متحقَّق منه | `path` من Go (2,642/2,642) |
| Ruby | متحقَّق منه | `shellwords` من Ruby 3.3 (1,617/1,617) |
| Java | متحقَّق منه | JDK 21 خلف واجهة (facade) (4,492/4,492) |
| C | متحقَّق منه | libavutil من ffmpeg، وglibc |
| C# | متحقَّق منه | Google.Protobuf (2,941/2,941) |
| PHP | متحقَّق منه | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | مختبَر | حالات الاختبار الثابتة (fixtures) في هذا المستودع؛ Android على جهاز تلفاز واحد، تطابقت 279 من 291 حالة، ولم يُتحقق بعد من 12 |
| PowerShell | مختبَر | حالات الاختبار الثابتة (fixtures) في هذا المستودع |
| Swift | مختبَر | حالات الاختبار الثابتة (fixtures) في هذا المستودع |

**متحقَّق منه** يعني أنه نُقل من البداية إلى النهاية على شيفرة حقيقية كتبها شخص آخر؛ و**مختبَر** يعني أنه مغطّى باختبارات هذا المستودع على fixtures. كل تشغيل، مع التواريخ وطريقة التحقق: [STATUS.md](STATUS.md).

## الأوامر

| الأمر | ما يفعله |
| --- | --- |
| `oxidise go -- <workload>` | يحلّل الأداء، ويبني جسرًا لأكثر دالة استهلاكًا للوقت، ويسجّلها، ويسلّم النقل إلى وكيلك، ويمرّره على gate، ثم يفعّله |
| `oxidise analyze <repo>` | خطة ترحيل مرتّبة: الوحدات، والجاهزية، والمخاطر، والاعتماديات |
| `oxidise profile <repo> -- <workload>` | ما الأكثر استهلاكًا للوقت تحت حمل عمل حقيقي، وما الذي يجب نقله أو تجميعه |
| `oxidise bridge <repo> <unit>` | حزمة crate بلغة Rust مع روابط (bindings) لوحدة واحدة، والبدائل الفارغة في `src/port.rs` |
| `oxidise record <crate>` | يسجّل ما يعيده الأصل وما يرميه وما يطبعه (`--inputs`، `--from-tests`، `--pin-clock`) |
| `oxidise explore <crate>` | كل حالة تصل إليها الفئة، كلٌّ بأقصر سلسلة استدعاءات (`--dot` يرسم المخطط) |
| `oxidise diff <crate>` | يعيد تشغيل كل حالة مسجّلة مقابل وحدة Rust (module) |
| `oxidise bench <crate>` | يقيس زمن الأصل وRust على الحالات المسجّلة، بما في ذلك الجسر |
| `oxidise fuzz <crate>` | مدخلات جديدة عبر الجانبين: ما لم يغطّه التسجيل |
| `oxidise gate <crate>` | تعريف الإنجاز |
| `oxidise selftest` | زرع منافذ خاطئة في مجلد مؤقت والتحقق من أن `diff` و`gate` يرفضان كلًّا منها |
| `oxidise enable` / `disable <crate>` | يحوّل الاستدعاءات إلى Rust، أو يعيدها |
| `oxidise report <crate>` | `REPORT.md` وبطاقة لطلب سحب (pull request) |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | ينقل أداة CLI أو خادمًا بالكامل |
| `oxidise obligations <repo>` | يسرد ما يقدّمه الأصل، ومع `--check` ما الذي لا يزال يمنع `app lift` |
| `oxidise result <id>` | يقرأ جزءًا من نتيجة أكبر من أن تُعطى كاملة (يحفظها `--detail summary` أو `auto`)، بمؤشر JSON و`--match` وبالصفحات |
| `oxidise rules <repo> --add "<rule>"` | سلوك صحّحته، تحتفظ به كل عملية نقل لاحقة |
| `oxidise map <repo>` | كل وحدة، وحزمتها crate، وحالاتها، وآخر diff |
| `oxidise cases <crate>` | لكل دالة: الحالات، ونسبة ما رمى خطأ، وأكثر الأخطاء تكرارًا؛ يضيف `--stats` أنواع القيم لكل وسيط ونتيجة؛ ويسرد `--minimize` الحالات التي لا تضيف شيئًا جديدًا |
| `oxidise log <repo>` | كل تفعيل أو إيقاف، وكل نتيجة لـ wire وlift وgate، من `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | التثبيت للوكلاء، وفحص بيئات التشغيل، وخادم MCP |

## الرخصة

[MIT](../LICENSE-MIT) © Oxidise contributors. النقول والشيفرة المولّدة في
مستودعك ملكك.

</div>
