<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="Kepiting oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Tulis ulang aplikasi Anda dalam Rust, dan buktikan perilakunya tetap sama.
</p>

<p align="center"><b>Dokumentasi:</b> <a href="https://oxidise.dev/id">https://oxidise.dev/id</a></p>

<p align="center"><a href="translations.md">🌐 Bahasa lain</a></p>

<p align="center"><sub>Terjemahan ini dikelola oleh komunitas dan bisa tertinggal dari <a href="../README.md">README berbahasa Inggris</a>.</sub></p>

## Sponsor

<p align="center"><sub>Keamanan Anda yang utama: sponsor mendapat logo dan tautan di sini, serta shout-out di media sosial. Tidak ada rekomendasi berbayar dan tidak ada panduan setup untuk reseller API AI pihak ketiga, jadi tidak ada apa pun di sini yang mengarahkan kode, key, atau data Anda ke tempat yang tidak Anda pilih.</sub></p>

## Mulai cepat

Tempel ini ke agen coding Anda:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Atau pasang sendiri:

```sh
cargo install oxidise   # atau: npm install -g oxidise
oxidise setup           # menambahkannya ke Claude Code, Codex, Cursor, Gemini CLI, dan OpenCode
oxidise doctor          # memeriksa runtime yang dibutuhkan versi asli Anda, beserta perbaikan untuk masing-masing
```

Atau dengan manajer paket (`.deb` tersedia di setiap rilis; selengkapnya di [instalasi](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Perekaman menjalankan kode sungguhan dari versi asli. Bekerjalah pada salinan, dan arahkan server ke basis data uji.
> `record --sandbox` dan `app record --sandbox` menjalankannya tanpa jaringan, dengan repositori hanya-baca dan batas CPU (sandbox-exec di macOS, bubblewrap di Linux; `doctor` memeriksa keberadaannya). Tidak ada batas memori di macOS, dan jalur Linux belum pernah dijalankan (lihat [STATUS.md](STATUS.md)).

> [!TIP]
> **Agen:** baca [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) untuk langkah instalasi, semua perintah, dan alur porting.

## Cara kerjanya

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/id-dark.svg">
    <img src="assets/how-it-works/id-light.svg" width="880" alt="analyze merencanakan apa yang di-port; oxidise go membuat jembatan, merekam, membiarkan agen Anda mem-port dan menjalankan gate, berulang sampai setiap kasus yang direkam cocok; lalu enable mengalihkan pemanggil ke Rust">
  </picture>
</p>

**Apa yang dianggap selesai.** Perilaku, bukan tes Anda. `record` menjalankan versi asli dengan input yang dihasilkan dan yang diberikan, lalu menyimpan apa yang dikembalikan, dilempar, dan dicetak setiap panggilan. Port selesai saat `gate` lolos: setiap kasus yang direkam cocok (termasuk tipe error), dan fmt, clippy, `cargo test`, pemeriksaan `unsafe`, pemeriksaan stub, serta pemeriksaan jawaban rekaman yang ditempel ke port semuanya lolos. Pesan error diabaikan secara default. `record --messages` membandingkannya di setiap `diff` dan `gate` berikutnya. Go dan Swift membandingkan pesan dengan atau tanpa `--messages`, kecuali untuk trap Swift. Tes Anda sendiri juga dijalankan.

**Bukan bukti formal.** Oxidise memeriksa bahwa port sama dengan program asli pada kasus yang dijalankannya. [Anneal](https://github.com/google/anneal) membuktikan kode Rust terhadap sebuah spesifikasi, misalnya bahwa kode `unsafe` bebas dari undefined behavior. Port yang mempertahankan `unsafe` bisa memakai keduanya: saat Anneal terpasang, `gate` menjalankannya dan mencetak baris `anneal`.

**Tes Anda menjadi kasus.** `record --from-tests -- npx jest` (atau `pytest`) menjalankan suite tes milik versi asli dan merekam setiap panggilan yang dibuatnya ke unit. `--pin-clock` mengunci jam dan angka acak di kedua sisi, sehingga kode yang bergantung pada tanggal bisa cocok.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Mem-port seluruh aplikasi: analyze merencanakannya, Anda yang memutuskan, app record merekam perilaku nyatanya, front door menjalankan Rust di depan versi asli, unit dipindahkan satu per satu sampai tidak ada lagi yang kembali ke versi asli, lalu lift menyisakan aplikasi Rust murni">
  </picture>
</p>

**Aplikasi utuh: CLI dan server.** `app record` merekam CLI (kode keluar, stdout, stderr, file yang ditulis) atau, dengan `--http`, jawaban server untuk setiap permintaan. `app front-door` membuat kerangka `rust/app`, binary Rust yang memegang titik masuk dan menyerahkan semua yang belum di-port ke versi asli. `app wire` memindahkan unit satu per satu, `app replay` harus tetap 100% sementara tingkat fallback turun ke nol, dan `app lift` menyisakan aplikasi Rust murni.

**Efek samping ikut dihitung.** Port yang lupa mengirim webhook atau email harus gagal. `app record --effects http,smtp` (atau `--effect-env WEBHOOK_URL=http-url`) mengarahkan aplikasi ke pengganti lokal yang merekam setiap panggilan dan email keluar, dan `--db-dump "sqlite3 app.db .dump"` merekam basis data setelah setiap permintaan; replay memeriksa bahwa port melakukan hal yang sama.

**Apa yang ditunggu `app lift`.** `oxidise obligations <repo>` mendaftar apa yang ditawarkan versi asli (export, perintah, flag, route, variabel lingkungan, tempat-tempat ia sengaja gagal), dan `--evidence` menautkan setiap item ke kasus rekaman yang menjalankannya. `obligations --check` menyebutkan apa yang masih memblokir `app lift`: item yang tidak dijalankan kasus mana pun, kelompok yang belum disahkan siapa pun, file yang diharapkan dengan baris `...`, fallback yang diambil front door yang tidak dijelaskan kasus mana pun. Hanya export yang bisa didaftar lengkap; sisanya adalah apa yang dikenali detektor, dan seseorang mengesahkannya (`obligations attest`) atau mengecualikan sebuah item dengan alasan (`obligations waive`); setiap keputusan menulis sebuah ADR. Server MCP menyediakan `obligations`, `obligations_check`, dan `obligations_fallbacks`; dua yang pertama hanya membaca, yang ketiga hanya menulis bila diberi `write` atau `inputs`, dan tidak satu pun yang mengecualikan, mengesahkan, atau mengikat kasus ke sebuah kewajiban: keputusan ada di tangan Anda. Port yang dibuat dengan rilis sebelumnya berhenti di `app lift` berikutnya sampai `obligations <repo> --check` tidak mendaftar apa pun.

**Versi asli terus berubah?** `app drift` memutar ulang versi asli terhadap rekamannya dan mendaftar apa yang kini menjawab berbeda, dan [GitHub Action](install.md#in-ci) menjalankan `gate` di setiap push.

**Anda yang memutuskan.** Saat Anda mengoreksi perilaku port, `rules --add "<rule>"` menyimpannya, dan setiap prompt agen berikutnya menyertakannya. Semua yang ditulis oxidise ada di `<repo>/rust/`.

**Laporan atau migrasi, Anda yang pilih.** `analyze` dan `profile` hanya melapor: rencana berperingkat tentang apa yang perlu di-port, dan bagian mana yang panas di bawah beban kerja nyata. Keduanya perintah biasa, jadi laporannya tidak memakan token. `go` memigrasikan satu unit: membuat jembatan untuk fungsi terpanas, merekamnya, menyerahkan port ke agen Anda, lalu mem-build, membandingkan, dan menjalankan `gate` padanya, dan baru mengaktifkannya saat semuanya cocok. `go` membutuhkan `profile`, jadi ia berjalan untuk TS/JS, Python, Go, Ruby, dan Java; untuk TS/JS dan Python ia mengaktifkan unit di tempat (`disable` mematikannya kembali), dan untuk yang lain ia berhenti setelah `gate` dan `bench`. Unit PowerShell melewati `bridge`, `record`, `diff`, `gate`, dan `enable` secara manual: `profile` tidak menjalankan PowerShell.

**Berapa lama satu run.** Satu run `go` mem-port satu unit, dengan paling banyak `--rounds` giliran agen (default 3): satu untuk port, lalu satu per diff atau gate yang gagal. Seluruh aplikasi berarti satu run per unit, jadi Anda bisa berhenti setelah yang mana pun.

**Model murah untuk rencana, model kuat untuk port.** Rencana tidak butuh model. Untuk port, berikan perintah agen apa pun: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agen.** `oxidise setup` menambahkannya ke Claude Code, Codex, Cursor, Gemini CLI, dan OpenCode. Klien MCP lain bisa menjalankan `oxidise mcp`, dan skill-nya juga bisa dipasang sendiri dengan `npx skills add piyushdotcomm/oxidise` (lihat [instalasi](install.md)).

## Bagaimana Shopify melakukannya

Shopify menulis ulang Storefront Renderer-nya dari Ruby ke Rust dalam sekitar 90 hari, tepat waktu untuk Black Friday. Agen menulis Rust-nya, dan contoh tersimpan dari perilaku Ruby (mereka menyebutnya spec) menilai setiap perubahan: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, Desember 2026). Angka dari artikelnya:

- 20 spec lolos di hari pertama, lebih dari 34,000 di akhir;
- hampir 20,000 PR di-merge sebelum Black Friday;
- separuh CPU dan separuh waktu respons median dibanding Ruby, dengan waktu respons median server turun 48%;
- sekitar 350 miliar request selama lima hari Black Friday dan Cyber Monday, tanpa satu incident pun.

Shopify tidak memakai Oxidise. Ini pendekatan yang sama, dikemas untuk aplikasi Anda: case yang direkam adalah spec-nya, `diff`, `gate` dan `app replay` menilai setiap perubahan secara lokal, `fuzz --keep`, `shadow` dan `app shadow --keep` menemukan case yang tidak ditulis siapa pun, dan front door memindahkan satu unit setiap kali, dengan kill switch. Apa yang diajarkan tulisan mereka, dan perintah mana yang mengerjakan tiap bagian: [panduan porting](porting-guide.md) dan [rollout](rollout.md).

## Bahasa

| Bahasa | Status | Diperiksa pada |
| --- | --- | --- |
| TypeScript/JavaScript | Terverifikasi | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Terverifikasi | `colorsys` milik CPython (2,400/2,400 kasus) |
| Go | Terverifikasi | `path` milik Go (2,642/2,642) |
| Ruby | Terverifikasi | `shellwords` dari Ruby 3.3 (1,617/1,617) |
| Java | Terverifikasi | JDK 21 di balik facade (4,492/4,492) |
| C | Terverifikasi | libavutil milik ffmpeg, glibc |
| C# | Terverifikasi | Google.Protobuf (2,941/2,941) |
| PHP | Terverifikasi | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Teruji | fixture repositori ini; Android di satu TV, 279 dari 291 kasus cocok, 12 belum diselidiki |
| PowerShell | Teruji | fixture repositori ini |
| Swift | Teruji | fixture repositori ini |

**Terverifikasi** berarti di-port dari ujung ke ujung pada kode nyata yang ditulis orang lain; **Teruji** berarti dicakup oleh tes repositori ini pada fixture. Setiap run, dengan tanggal dan cara pemeriksaannya: [STATUS.md](STATUS.md).

## Perintah

| Perintah | Fungsinya |
| --- | --- |
| `oxidise go -- <workload>` | Mem-profile, membuat jembatan untuk fungsi terpanas, merekamnya, menyerahkan port ke agen Anda, menjalankan gate, mengaktifkannya |
| `oxidise analyze <repo>` | Rencana migrasi berperingkat: unit, kesiapan, risiko, dependensi |
| `oxidise profile <repo> -- <workload>` | Bagian mana yang panas di bawah beban kerja nyata, dan apa yang perlu di-port atau digabung |
| `oxidise bridge <repo> <unit>` | Crate Rust dengan binding untuk satu unit, stub di `src/port.rs` |
| `oxidise record <crate>` | Merekam apa yang dikembalikan, dilempar, dan dicetak versi asli (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Setiap state yang dicapai sebuah class, masing-masing lewat urutan panggilan terpendeknya (`--dot` menggambar grafnya) |
| `oxidise diff <crate>` | Memutar ulang setiap kasus rekaman terhadap modul Rust |
| `oxidise bench <crate>` | Mengukur waktu versi asli dan Rust pada kasus rekaman, termasuk jembatannya |
| `oxidise fuzz <crate>` | Input baru melalui kedua sisi: apa yang tidak tercakup rekaman |
| `oxidise gate <crate>` | Definisi selesai |
| `oxidise selftest` | Menanam port yang salah di folder sementara dan memeriksa bahwa `diff` dan `gate` menolak masing-masing |
| `oxidise enable` / `disable <crate>` | Mengalihkan pemanggil ke Rust, atau kembali |
| `oxidise report <crate>` | `REPORT.md` dan kartu untuk pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Mem-port seluruh CLI atau server |
| `oxidise obligations <repo>` | Apa yang ditawarkan versi asli, dan dengan `--check` apa yang masih memblokir `app lift` |
| `oxidise result <id>` | Membaca sebagian hasil yang terlalu besar untuk diberikan utuh (`--detail summary` atau `auto` menyimpannya), lewat JSON pointer, `--match` dan halaman |
| `oxidise rules <repo> --add "<rule>"` | Perilaku yang Anda koreksi, dipertahankan oleh setiap port berikutnya |
| `oxidise map <repo>` | Setiap unit, crate-nya, kasusnya, dan diff terakhirnya |
| `oxidise cases <crate>` | Per fungsi: kasus, porsi yang melempar error, error yang paling sering; `--stats` menambahkan jenis nilai per argumen dan hasil; `--minimize` mendaftar kasus yang tidak menambah hal baru |
| `oxidise log <repo>` | Setiap pengaktifan atau penonaktifan, serta setiap hasil wire, lift, dan gate, dari `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | Instalasi untuk agen, pemeriksaan runtime, server MCP |

## Lisensi

[MIT](../LICENSE-MIT) © Oxidise contributors. Port dan kode yang dihasilkan di repositori Anda adalah milik Anda.
