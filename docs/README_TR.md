<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="oxidise yengeci">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Uygulamanızı Rust ile yeniden yazın ve hâlâ aynı davrandığını kanıtlayın.
</p>

<p align="center"><b>Dokümantasyon:</b> <a href="https://oxidise.dev/tr">https://oxidise.dev/tr</a></p>

<p align="center"><a href="translations.md">🌐 Diğer diller</a></p>

<p align="center"><sub>Bu çeviri topluluk tarafından sürdürülmektedir ve <a href="../README.md">İngilizce README</a>'nin gerisinde kalabilir.</sub></p>

## Hızlı başlangıç

Bunu kodlama ajanınıza yapıştırın:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Ya da kendiniz kurun:

```sh
cargo install oxidise   # ya da: npm install -g oxidise
oxidise setup           # Claude Code, Codex, Cursor, Gemini CLI ve OpenCode'a ekler
oxidise doctor          # orijinalinizin ihtiyaç duyduğu çalışma ortamlarını denetler, her biri için çözümüyle
```

Ya da bir paket yöneticisiyle (`.deb` her release ile birlikte gelir; ayrıntılar: [kurulum](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Kayıt, orijinalin gerçek kodunu çalıştırır. Bir kopya üzerinde çalışın ve sunucuyu bir test veritabanına yönlendirin.
> `record --sandbox` ve `app record --sandbox` onu ağ erişimi olmadan, repo salt okunur hâlde ve bir CPU sınırıyla çalıştırır (macOS'te sandbox-exec, Linux'ta bubblewrap; `doctor` bunun olup olmadığını kontrol eder). macOS'te bellek sınırı yoktur ve Linux yolu henüz çalıştırılmadı (bkz. [STATUS.md](STATUS.md)).

> [!TIP]
> **Ajanlar:** kurulum adımları, tüm komutlar ve port etme akışı için [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) dosyasını okuyun.

## Nasıl çalışır

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/tr-dark.svg">
    <img src="assets/how-it-works/tr-light.svg" width="880" alt="analyze neyin port edileceğini planlar; oxidise go köprü kurar, kaydeder, portu ajanınıza yazdırır ve gate'ten geçirir, kaydedilen her vaka eşleşene kadar tekrarlar; ardından enable çağıranları Rust'a geçirir">
  </picture>
</p>

**Ne zaman bitmiş sayılır.** Testleriniz değil, davranış. `record` orijinali üretilmiş ve verilmiş girdilerle çalıştırır ve her çağrının döndürdüğünü, fırlattığını ve yazdırdığını kaydeder. Bir port, `gate` geçtiğinde biter: kaydedilen her vaka eşleşir (hata türleri dahil); fmt, clippy, `cargo test`, `unsafe` kontrolü, stub kontrolü ve porta yapıştırılmış kayıtlı cevap kontrolü de geçer. Hata mesajları varsayılan olarak yok sayılır. `record --messages` onları sonraki her `diff` ve `gate` çalışmasında karşılaştırır. Go ve Swift, Swift trap'leri dışında, mesajları `--messages` olsa da olmasa da karşılaştırır. Kendi testleriniz de çalışır.

**Bir ispat değil.** Oxidise, bir port'un çalıştırdığı vakalarda orijinal programla aynı davrandığını kontrol eder. [Anneal](https://github.com/google/anneal) ise Rust kodunu bir spesifikasyona karşı ispatlar, örneğin `unsafe` kodunun tanımsız davranıştan arınmış olduğunu. `unsafe` tutan bir port ikisine birden sahip olabilir: Anneal kuruluysa `gate` onu çalıştırır ve bir `anneal` satırı yazdırır.

**Testleriniz vakaya dönüşür.** `record --from-tests -- npx jest` (ya da `pytest`) orijinalin kendi test takımını çalıştırır ve birime yaptığı her çağrıyı kaydeder. `--pin-clock` iki tarafta da saati ve rastgele sayıları sabitler, böylece tarihe bağlı kod da eşleşebilir.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Bütün bir uygulamayı port etmek: analyze planlar, kararları siz verirsiniz, app record gerçek davranışını kaydeder, front door Rust'ı orijinalin önünde çalıştırır, birimler hiçbir şey orijinale düşmeyene kadar birer birer taşınır, sonra lift geriye saf bir Rust uygulaması bırakır">
  </picture>
</p>

**Bütün uygulamalar: CLI'lar ve sunucular.** `app record` bir CLI'ı (çıkış kodu, stdout, stderr, yazılan dosyalar) ya da `--http` ile bir sunucunun her isteğe verdiği cevapları kaydeder. `app front-door`, giriş noktasını üstlenen ve henüz port edilmemiş her şeyi orijinale devreden bir Rust ikilisi olan `rust/app` iskeletini kurar. `app wire` birimleri birer birer taşır, fallback oranı sıfıra inerken `app replay` %100'de kalmalıdır ve `app lift` geriye saf bir Rust uygulaması bırakır.

**Yan etkiler de sayılır.** Webhook'u ya da e-postayı göndermeyi unutan bir port başarısız olmalıdır. `app record --effects http,smtp` (ya da `--effect-env WEBHOOK_URL=http-url`) uygulamayı giden her çağrıyı ve e-postayı kaydeden yerel yedeklere yönlendirir, `--db-dump "sqlite3 app.db .dump"` ise her istekten sonra veritabanını kaydeder; replay portun da aynısını yaptığını kontrol eder.

**`app lift` neyi bekler.** `oxidise obligations <repo>` orijinalin sunduklarını listeler (export'lar, komutlar, flag'ler, route'lar, ortam değişkenleri, bilerek hata verdiği yerler), `--evidence` ise her maddeyi onu çalıştıran kaydedilmiş vakalara bağlar. `obligations --check`, `app lift`'i hâlâ neyin engellediğini söyler: hiçbir vakanın çalıştırmadığı bir madde, kimsenin onaylamadığı bir aile, `...` satırı içeren beklenen bir dosya, front door'un düştüğü ve hiçbir vakanın açıklamadığı bir fallback. Yalnızca export'lar eksiksiz listelenebilir; geri kalanı dedektörlerin tanıdıklarıdır ve bunu bir insan onaylar (`obligations attest`) ya da bir maddeyi gerekçesiyle muaf tutar (`obligations waive`); her karar bir ADR yazar. MCP sunucusu `obligations`, `obligations_check` ve `obligations_fallbacks` sunar; ilk ikisi yalnızca okur, üçüncüsü yalnızca `write` ya da `inputs` verildiğinde yazar ve hiçbiri muaf tutmaz, onaylamaz ya da bir vakayı bir yükümlülüğe bağlamaz: karar size kalır. Önceki bir sürümle yapılmış bir port, `obligations <repo> --check` hiçbir şey listelemeyene kadar bir sonraki `app lift`'te durur.

**Orijinal değişmeye devam mı ediyor?** `app drift` orijinali kendi kaydına karşı yeniden oynatır ve artık farklı cevap verenleri listeler; [GitHub Action](install.md#in-ci) da her push'ta `gate` çalıştırır.

**Kararları siz verirsiniz.** Portun davranışını düzelttiğinizde `rules --add "<rule>"` bunu saklar ve sonraki her ajan istemi onu içerir. oxidise'in yazdığı her şey `<repo>/rust/` içinde durur.

**Rapor mu, taşıma mı, siz seçin.** `analyze` ve `profile` yalnızca rapor verir: neyin port edileceğine dair sıralı bir plan ve gerçek bir iş yükü altında neyin sıcak olduğu. Bunlar düz komutlardır, bu yüzden rapor hiç token harcamaz. `go` bir birimi taşır: en sıcak fonksiyon için köprü kurar, onu kaydeder, portu ajanınıza verir, sonra derler, karşılaştırır ve `gate`'ten geçirir; yalnızca her şey eşleşirse devreye alır. `go` için `profile` gerekir, bu yüzden TS/JS, Python, Go, Ruby ve Java için çalışır; TS/JS ve Python'da birimi yerinde devreye alır (`disable` yeniden kapatır), diğerlerinde `gate` ve `bench`'ten sonra durur. PowerShell birimleri `bridge`, `record`, `diff`, `gate` ve `enable` adımlarından elle geçer: `profile` PowerShell çalıştırmaz.

**Bir çalıştırma ne kadar sürer.** Bir `go` çalıştırması bir birimi port eder ve en fazla `--rounds` ajan turu kullanır (varsayılan 3): biri port için, sonra başarısız her diff ya da gate için bir tane. Bütün bir uygulama birim başına bir çalıştırmadır, yani herhangi birinden sonra durabilirsiniz.

**Plan için ucuz model, port için güçlü model.** Plan için model gerekmez. Port için herhangi bir ajan komutu verin: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Ajanlar.** `oxidise setup` onu Claude Code, Codex, Cursor, Gemini CLI ve OpenCode'a ekler. Diğer MCP istemcileri `oxidise mcp` çalıştırabilir; skill ayrıca `npx skills add piyushdotcomm/oxidise` ile tek başına da kurulur (bkz. [kurulum](install.md)).

## Shopify bunu nasıl yaptı

Shopify, Storefront Renderer'ını yaklaşık 90 günde, Black Friday'e yetişecek şekilde Ruby'den Rust'a yeniden yazdı. Rust'ı ajanlar yazdı, Ruby davranışının kaydedilmiş örnekleri (onlar bunlara spec diyor) her değişikliği değerlendirdi: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, Aralık 2026). Makaledeki rakamlarla:

- ilk gün 20 spec geçti, sonunda 34,000'den fazlası;
- Black Friday'e kadar 20,000'e yakın PR merge edildi;
- Ruby'nin yarısı kadar CPU ve yarısı kadar medyan yanıt süresi; medyan sunucu yanıt süresi %48 düştü;
- Black Friday ve Cyber Monday'in beş gününde yaklaşık 350 milyar istek, tek bir incident yaşanmadan.

Shopify, Oxidise kullanmadı. Yaklaşım aynı, sizin uygulamanız için paketlenmiş hali: kaydedilen case'ler spec'lerdir, `diff`, `gate` ve `app replay` her değişikliği yerelde değerlendirir, `fuzz --keep`, `shadow` ve `app shadow --keep` kimsenin yazmadığı case'leri bulur, front door da bir kill switch ile her seferinde bir birimi taşır. Yazılarının öğrettikleri ve her parçayı hangi komutun yaptığı: [porting rehberi](porting-guide.md) ve [rollout](rollout.md).

## Diller

| Dil | Durum | Nerede denendi |
| --- | --- | --- |
| TypeScript/JavaScript | Doğrulandı | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Doğrulandı | CPython'ın `colorsys` modülü (2,400/2,400 vaka) |
| Go | Doğrulandı | Go'nun `path` paketi (2,642/2,642) |
| Ruby | Doğrulandı | Ruby 3.3'ten `shellwords` (1,617/1,617) |
| Java | Doğrulandı | Bir cephe arkasında JDK 21 (4,492/4,492) |
| C | Doğrulandı | ffmpeg'in libavutil'i, glibc |
| C# | Doğrulandı | Google.Protobuf (2,941/2,941) |
| PHP | Doğrulandı | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Test edildi | bu reponun fixture'ları; bir TV'de Android, 291 vakanın 279'u eşleşti, 12'si henüz incelenmedi |
| PowerShell | Test edildi | bu reponun fixture'ları |
| Swift | Test edildi | bu reponun fixture'ları |

**Doğrulandı**, başkasının yazdığı gerçek kod üzerinde baştan sona port edildi demektir; **Test edildi**, bu reponun fixture'lar üzerindeki testleriyle kapsandı demektir. Her çalıştırma, tarihleri ve nasıl kontrol edildiğiyle: [STATUS.md](STATUS.md).

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `oxidise go -- <workload>` | Profil çıkarır, en sıcak fonksiyon için köprü kurar, onu kaydeder, portu ajanınıza verir, gate'ten geçirir, devreye alır |
| `oxidise analyze <repo>` | Sıralı taşıma planı: birimler, hazırlık, riskler, bağımlılıklar |
| `oxidise profile <repo> -- <workload>` | Gerçek bir iş yükü altında neyin sıcak olduğu, neyin port edileceği ya da toplu çağrılacağı |
| `oxidise bridge <repo> <unit>` | Bir birim için bağlamaları olan Rust crate'i, stub'lar `src/port.rs` içinde |
| `oxidise record <crate>` | Orijinalin döndürdüğünü, fırlattığını ve yazdırdığını kaydeder (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Bir class'ın ulaştığı her durum, her biri en kısa çağrı dizisiyle (`--dot` grafiği çizer) |
| `oxidise diff <crate>` | Kaydedilen her vakayı Rust modülüne karşı yeniden oynatır |
| `oxidise bench <crate>` | Orijinali ve Rust'ı kaydedilen vakalarda ölçer, köprü dahil |
| `oxidise fuzz <crate>` | İki taraftan da yeni girdiler: kaydın kapsamadığı şeyler |
| `oxidise gate <crate>` | Bitmiş sayılmanın tanımı |
| `oxidise selftest` | Geçici bir klasöre yanlış portlar koyar ve `diff` ile `gate`in her birini reddettiğini kontrol eder |
| `oxidise enable` / `disable <crate>` | Çağıranları Rust'a geçirir ya da geri alır |
| `oxidise report <crate>` | `REPORT.md` ve bir pull request için kart |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Bütün bir CLI'ı ya da sunucuyu port eder |
| `oxidise obligations <repo>` | Orijinalin sundukları, `--check` ile de `app lift`'i hâlâ neyin engellediği |
| `oxidise result <id>` | Tamamı verilemeyecek kadar büyük bir sonucun bir kısmını okur (`--detail summary` ya da `auto` onu saklar): JSON pointer, `--match` ve sayfalarla |
| `oxidise rules <repo> --add "<rule>"` | Düzelttiğiniz davranış, sonraki her portta korunur |
| `oxidise map <repo>` | Her birim, crate'i, vakaları ve son diff'i |
| `oxidise cases <crate>` | Fonksiyon başına: vakalar, hata fırlatanların oranı, en sık hatalar; `--stats` argüman ve sonuç başına değer türlerini ekler; `--minimize` yeni bir şey katmayan vakaları listeler |
| `oxidise log <repo>` | Her devreye alma ya da kapatma, her wire, lift ve gate sonucu, `rust/audit.jsonl` dosyasından |
| `oxidise setup` / `doctor` / `mcp` | Ajanlar için kurulum, çalışma ortamı kontrolü, MCP sunucusu |

## Lisans

[MIT](../LICENSE-MIT) © Oxidise contributors. Reponuzdaki portlar ve üretilmiş kod sizindir.
