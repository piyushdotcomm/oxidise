<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="The Oxidise crab">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Viết lại ứng dụng bằng Rust, và chứng minh nó vẫn hoạt động y như cũ.
</p>

<p align="center"><b>Tài liệu:</b> <a href="https://oxidise.dev/vi">https://oxidise.dev/vi</a></p>

<p align="center"><a href="translations.md">🌐 Ngôn ngữ khác</a></p>

<p align="center"><sub>Bản dịch này do cộng đồng duy trì và có thể chậm hơn <a href="../README.md">README tiếng Anh</a>.</sub></p>

## Nhà tài trợ

## Bắt đầu nhanh

Dán đoạn này vào agent lập trình của bạn:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Hoặc tự cài đặt:

```sh
cargo install oxidise   # hoặc: npm install -g oxidise
oxidise setup           # thêm nó vào Claude Code, Codex, Cursor, Gemini CLI và OpenCode
oxidise doctor          # kiểm tra các runtime mà bản gốc cần, kèm cách sửa cho từng cái
```

Hoặc dùng trình quản lý gói (tệp `.deb` có trong mỗi bản phát hành; xem thêm ở [cài đặt](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Việc ghi sẽ chạy code thật của bản gốc. Hãy làm trên một bản sao, và trỏ server vào một cơ sở dữ liệu thử nghiệm.
> `record --sandbox` và `app record --sandbox` chạy nó không có mạng, repo ở chế độ chỉ đọc, kèm giới hạn CPU (sandbox-exec trên macOS, bubblewrap trên Linux; `doctor` kiểm tra xem có sẵn chưa). Trên macOS không có giới hạn bộ nhớ, và đường chạy trên Linux chưa được chạy thử (xem [STATUS.md](STATUS.md)).

> [!TIP]
> **Agent:** đọc [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) để xem các bước cài đặt, mọi lệnh và quy trình chuyển đổi.

## Cách hoạt động

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/vi-dark.svg">
    <img src="assets/how-it-works/vi-light.svg" width="880" alt="analyze lên kế hoạch port gì; oxidise go tạo cầu nối, ghi lại, để agent của bạn port và chạy gate, lặp lại đến khi mọi case đã ghi đều khớp; sau đó enable chuyển các lời gọi sang Rust">
  </picture>
</p>

**Thế nào là xong.** Hành vi, không phải test của bạn. `record` chạy bản gốc trên các input được sinh ra và được cung cấp, rồi lưu lại những gì mỗi lời gọi trả về, ném ra và in ra. Một bản port xong khi `gate` qua: mọi case đã ghi đều khớp (kể cả kiểu lỗi), và fmt, clippy, `cargo test`, kiểm tra `unsafe`, kiểm tra stub và kiểm tra câu trả lời đã ghi bị dán vào bản port đều qua. Mặc định, thông báo lỗi bị bỏ qua. `record --messages` so sánh chúng trong mọi lần `diff` và `gate` sau đó. Go và Swift so sánh thông báo dù có hay không có `--messages`, trừ các trap của Swift. Test của chính bạn cũng được chạy.

**Không phải là chứng minh.** Oxidise kiểm tra rằng port khớp với chương trình gốc trên các trường hợp nó đã chạy. [Anneal](https://github.com/google/anneal) chứng minh mã Rust theo một đặc tả, ví dụ mã `unsafe` không có hành vi không xác định. Một port giữ lại `unsafe` có thể có cả hai: khi Anneal được cài, `gate` chạy nó và in ra một dòng `anneal`.

**Test của bạn trở thành case.** `record --from-tests -- npx jest` (hoặc `pytest`) chạy bộ test của chính bản gốc và ghi lại mọi lời gọi mà nó thực hiện tới unit. `--pin-clock` cố định đồng hồ và số ngẫu nhiên ở cả hai phía, nên code phụ thuộc vào ngày tháng cũng có thể khớp.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Port cả một ứng dụng: analyze lập kế hoạch, bạn đưa ra quyết định, app record ghi lại hành vi thật, front door chạy Rust trước bản gốc, các unit được chuyển từng cái một cho đến khi không còn gì quay về bản gốc, rồi lift để lại một ứng dụng Rust thuần">
  </picture>
</p>

**Cả ứng dụng: CLI và server.** `app record` ghi lại một CLI (exit code, stdout, stderr, các file được ghi) hoặc, với `--http`, câu trả lời của server cho mọi request. `app front-door` dựng `rust/app`, một binary Rust nắm điểm vào và chuyển mọi thứ chưa được port cho bản gốc. `app wire` chuyển từng unit một, `app replay` phải giữ ở 100% trong khi tỷ lệ fallback giảm về không, và `app lift` để lại một ứng dụng Rust thuần.

**Tác dụng phụ cũng được tính.** Một bản port quên gửi webhook hoặc email phải thất bại. `app record --effects http,smtp` (hoặc `--effect-env WEBHOOK_URL=http-url`) trỏ ứng dụng tới các bản thay thế cục bộ ghi lại mọi lời gọi và thư gửi đi, và `--db-dump "sqlite3 app.db .dump"` ghi lại cơ sở dữ liệu sau mỗi request; replay kiểm tra rằng bản port làm điều tương tự.

**`app lift` chờ điều gì.** `oxidise obligations <repo>` liệt kê những gì bản gốc cung cấp (export, lệnh, flag, route, biến môi trường, những chỗ nó cố ý thất bại), và `--evidence` liên kết từng mục với các case đã ghi chạy qua mục đó. `obligations --check` cho biết điều gì vẫn đang chặn `app lift`: một mục không case nào chạy qua, một nhóm chưa ai xác nhận, một file kỳ vọng có dòng `...`, một fallback mà front door đã đi qua nhưng không case nào giải thích. Chỉ export là liệt kê được đầy đủ; phần còn lại là những gì các bộ phát hiện nhận ra, và một người xác nhận nó (`obligations attest`) hoặc miễn một mục kèm lý do (`obligations waive`); mỗi quyết định ghi ra một ADR. Server MCP cung cấp `obligations`, `obligations_check` và `obligations_fallbacks`; hai cái đầu chỉ đọc, cái thứ ba chỉ ghi khi được đưa `write` hoặc `inputs`, và không cái nào miễn, xác nhận hay gắn một case với một nghĩa vụ: việc quyết định là của bạn. Một bản port làm bằng bản phát hành trước sẽ dừng ở lần `app lift` kế tiếp cho đến khi `obligations <repo> --check` không liệt kê gì nữa.

**Bản gốc vẫn tiếp tục thay đổi?** `app drift` chạy lại bản gốc so với bản ghi của nó và liệt kê những gì giờ trả lời khác đi, và [GitHub Action](install.md#in-ci) chạy `gate` ở mỗi lần push.

**Bạn là người quyết định.** Khi bạn sửa hành vi của bản port, `rules --add "<rule>"` giữ lại điều đó, và mọi prompt sau này cho agent đều kèm theo nó. Mọi thứ oxidise ghi ra đều nằm trong `<repo>/rust/`.

**Báo cáo hay chuyển đổi, bạn chọn.** `analyze` và `profile` chỉ báo cáo: một kế hoạch xếp hạng những gì nên port, và phần nào nóng dưới tải thực. Đây là các lệnh thường, nên báo cáo không tốn token nào. `go` chuyển đổi một unit: tạo cầu nối cho hàm nóng nhất, ghi lại nó, giao bản port cho agent của bạn, rồi build, diff và chạy `gate`, và chỉ bật nó lên khi mọi thứ khớp. `go` cần `profile`, nên nó chạy cho TS/JS, Python, Go, Ruby và Java; với TS/JS và Python nó bật unit ngay tại chỗ (`disable` tắt nó đi), còn với các ngôn ngữ khác nó dừng sau `gate` và `bench`. Các unit PowerShell đi qua `bridge`, `record`, `diff`, `gate` và `enable` bằng tay: `profile` không chạy PowerShell.

**Một lần chạy mất bao lâu.** Một lần chạy `go` port một unit, với tối đa `--rounds` lượt agent (mặc định 3): một lượt cho bản port, rồi một lượt cho mỗi diff hoặc gate thất bại. Cả ứng dụng là một lần chạy cho mỗi unit, nên bạn có thể dừng sau bất kỳ lần nào.

**Model rẻ cho kế hoạch, model mạnh cho bản port.** Kế hoạch không cần model. Cho bản port, truyền bất kỳ lệnh agent nào: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agent.** `oxidise setup` thêm nó vào Claude Code, Codex, Cursor, Gemini CLI và OpenCode. Bất kỳ client MCP nào khác cũng có thể chạy `oxidise mcp`, và skill cũng có thể cài riêng bằng `npx skills add piyushdotcomm/oxidise` (xem [cài đặt](install.md)).

## Shopify đã làm thế nào

Shopify viết lại Storefront Renderer từ Ruby sang Rust trong khoảng 90 ngày, kịp cho Black Friday. Agent viết phần Rust, còn các ví dụ đã lưu về hành vi của Ruby (họ gọi là spec) đánh giá mọi thay đổi: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, tháng 12 năm 2026). Theo số liệu trong bài:

- 20 spec qua ngay ngày đầu, cuối cùng là hơn 34,000;
- gần 20,000 PR được merge trước Black Friday;
- dùng một nửa CPU và một nửa thời gian phản hồi trung vị so với Ruby, thời gian phản hồi trung vị của server giảm 48%;
- khoảng 350 tỷ request trong năm ngày Black Friday và Cyber Monday, không có một incident nào.

Shopify không dùng Oxidise. Đây là cùng một cách làm, được đóng gói cho app của bạn: các case đã ghi chính là spec, `diff`, `gate` và `app replay` đánh giá mọi thay đổi ngay trên máy, `fuzz --keep`, `shadow` và `app shadow --keep` tìm ra các case chưa ai viết, còn front door chuyển từng unit một, kèm kill switch. Bài viết của họ dạy gì, và lệnh nào làm phần nào: [hướng dẫn porting](porting-guide.md) và [rollout](rollout.md).

## Ngôn ngữ

| Ngôn ngữ | Trạng thái | Kiểm tra trên |
| --- | --- | --- |
| TypeScript/JavaScript | Đã xác minh | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Đã xác minh | `colorsys` của CPython (2,400/2,400 case) |
| Go | Đã xác minh | `path` của Go (2,642/2,642) |
| Ruby | Đã xác minh | `shellwords` từ Ruby 3.3 (1,617/1,617) |
| Java | Đã xác minh | JDK 21 sau một facade (4,492/4,492) |
| C | Đã xác minh | libavutil của ffmpeg, glibc |
| C# | Đã xác minh | Google.Protobuf (2,941/2,941) |
| PHP | Đã xác minh | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Đã kiểm thử | fixture của repo này; Android trên một TV, khớp 279 trên 291 case, 12 case chưa được điều tra |
| PowerShell | Đã kiểm thử | fixture của repo này |
| Swift | Đã kiểm thử | fixture của repo này |

**Đã xác minh** nghĩa là đã port trọn vẹn trên code thật do người khác viết; **Đã kiểm thử** nghĩa là được bao phủ bởi test của repo này trên fixture. Mọi lần chạy, kèm ngày và cách kiểm tra: [STATUS.md](STATUS.md).

## Các lệnh

| Lệnh | Chức năng |
| --- | --- |
| `oxidise go -- <workload>` | Profile, tạo cầu nối cho hàm nóng nhất, ghi lại nó, giao bản port cho agent của bạn, chạy gate, bật nó lên |
| `oxidise analyze <repo>` | Kế hoạch chuyển đổi được xếp hạng: unit, mức sẵn sàng, rủi ro, phụ thuộc |
| `oxidise profile <repo> -- <workload>` | Phần nào nóng dưới tải thực, và nên port hoặc gộp gì |
| `oxidise bridge <repo> <unit>` | Crate Rust có binding cho một unit, stub trong `src/port.rs` |
| `oxidise record <crate>` | Ghi lại những gì bản gốc trả về, ném ra và in ra (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Mọi trạng thái mà một class đạt tới, mỗi trạng thái bằng chuỗi lời gọi ngắn nhất (`--dot` vẽ đồ thị) |
| `oxidise diff <crate>` | Chạy lại mọi case đã ghi với module Rust |
| `oxidise bench <crate>` | Đo thời gian bản gốc và Rust trên các case đã ghi, tính cả cầu nối |
| `oxidise fuzz <crate>` | Input mới qua cả hai phía: những gì bản ghi chưa bao quát |
| `oxidise gate <crate>` | Định nghĩa của xong |
| `oxidise selftest` | Đặt các bản port sai vào một thư mục tạm và kiểm tra rằng `diff` và `gate` từ chối từng bản |
| `oxidise enable` / `disable <crate>` | Chuyển bên gọi sang Rust, hoặc chuyển lại |
| `oxidise report <crate>` | `REPORT.md` và một thẻ cho pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Port cả một CLI hoặc server |
| `oxidise obligations <repo>` | Những gì bản gốc cung cấp, và với `--check` thì điều gì vẫn đang chặn `app lift` |
| `oxidise result <id>` | Đọc một phần của kết quả quá lớn để trả nguyên vẹn (`--detail summary` hoặc `auto` giữ lại), theo JSON pointer, `--match` và từng trang |
| `oxidise rules <repo> --add "<rule>"` | Hành vi bạn đã sửa, được giữ trong mọi bản port sau này |
| `oxidise map <repo>` | Mọi unit, crate của nó, các case và diff gần nhất |
| `oxidise cases <crate>` | Theo từng hàm: số case, tỉ lệ ném lỗi, các lỗi thường gặp nhất; `--stats` thêm kiểu giá trị theo từng đối số và kết quả; `--minimize` liệt kê các case không thêm gì mới |
| `oxidise log <repo>` | Mọi lần bật hoặc tắt, mọi kết quả wire, lift và gate, từ `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | Cài đặt cho agent, kiểm tra runtime, server MCP |

## Giấy phép

[MIT](../LICENSE-MIT) © Oxidise contributors. Các bản port và code được tạo trong repo thuộc về bạn.
