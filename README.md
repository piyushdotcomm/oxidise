<p align="center">
  <img src="docs/assets/logo.png" width="120" height="120" alt="Oxidise logo">
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
  <b>Port your app to Rust with your coding agent, and prove the port still behaves the same.</b><br>
  Free, open source, runs on your machine, no account.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#results">Results</a> ·
  <a href="#supported-languages">Languages</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#documentation">Documentation</a>
</p>

Coding agents made rewriting cheap. The hard question comes after: is the Rust version the same? Same output, same errors, same edge cases.

Oxidise has no translator inside. Your coding agent writes the Rust. Oxidise records what the original code does, replays every recorded case against the port, and calls the port done only when every case matches.

> [!NOTE]
> Oxidise is not released yet. Build it from source (see [Quick start](#quick-start)).

## Features

- **Done means same behavior, not "it compiles".** `gate` passes only when every recorded case matches and `cargo fmt`, `clippy`, `cargo test`, an `unsafe` check and a stub check pass.
- **One function at a time.** Callers keep the same API, the rest of the app stays where it is, and `disable` switches back.
- **Whole apps too.** A Rust front door sits in front of a CLI or server and sends each request to Rust or to the original, so the app works at every step.
- **Side effects count.** Outgoing HTTP calls, mail and database changes are recorded and replayed, so a port that forgets to send the webhook fails.
- **Local only.** No telemetry, no account. The plan (`analyze`) needs no model and costs no tokens.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-dark.svg">
    <img src="docs/assets/how-it-works-light.svg" width="880" alt="analyze plans what to port; oxidise go bridges, records, lets your agent port and gates the result">
  </picture>
</p>

1. **Plan.** `analyze` ranks what to port and what is risky. `profile` shows what is hot under a real workload.
2. **Bridge.** `bridge` creates a Rust crate with bindings for one unit and stubs in `src/port.rs`.
3. **Record.** `record` runs the original on generated and given inputs and saves what each call returns, throws and prints. `record --from-tests` turns the original's own test suite into cases.
4. **Port.** Your coding agent fills in `src/port.rs`.
5. **Check.** `diff` replays every case against the Rust module. `gate` is the definition of done.
6. **Switch.** `enable` points callers at Rust, and `disable` switches them back.

`go` runs the whole loop for the hottest portable function of a workload, in one command.

> [!IMPORTANT]
> Oxidise checks that a port matches the original program on the cases it ran. It is not a proof. [Anneal](https://github.com/google/anneal) proves Rust code against a spec, and when it is installed, `gate` runs it for ports that keep `unsafe`.

### Whole apps

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-app-dark.svg">
    <img src="docs/assets/how-it-works-app-light.svg" width="880" alt="Porting a whole app: analyze plans it, app record captures its real behavior, the front door runs Rust in front of the original, units move over one by one until nothing falls back, then lift leaves a pure Rust app">
  </picture>
</p>

`app record` records a CLI (exit code, stdout, stderr, files written) or, with `--http`, a server's answers to every request. `app front-door` scaffolds a Rust binary that owns the entry point and hands everything not yet ported to the original. `app wire` moves units over one at a time. `app replay` must stay at 100% while the fallback rate drops to zero, and `app lift` leaves a pure Rust app. `app drift` tells you when the original has changed since the recording.

## Quick start

Requirements: a Rust toolchain (1.97 or newer) and the runtime of the app you are porting, such as Node, Python or Go. `oxidise doctor` checks them and prints the fix for each one that is missing.

```sh
git clone https://github.com/piyushdotcomm/oxidise.git oxidise
cd oxidise
cargo install --path .

oxidise setup     # registers Oxidise with Claude Code, Codex, Cursor, Gemini CLI and OpenCode
oxidise doctor    # checks the runtimes your original needs
```

Then paste this into your coding agent, with the command that is slow in your app:

```text
Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

To see the plan first, run `oxidise analyze .`.

See [docs/install.md](docs/install.md) for runtimes, agent setup, CI and Windows notes.

## Results

Real code written by other people, run through Oxidise. Each row links to the full run with dates, commands and the cases that failed on the way. [All runs](docs/real-world.md).

| Project | What was ported | Behavior | Speed |
|---|---|---|---|
| [Prettier](docs/real-world.md#prettier) | JS, TS, JSON, GraphQL, YAML, Markdown, CSS, SCSS, Less | 17,224/17,224 byte-identical | CLI on 59 real files: 3.63 s to 0.20 s (**18x**, mostly Node start-up) |
| [ESLint](docs/real-world.md#eslint) | the linter core and 90 rules, behind a Rust front door | 10,585/10,585 byte-identical stdout, stderr and exit code | |
| [ffmpeg libavutil](docs/real-world.md#ffmpeg) | 10 crates of portable C | 226,447/226,447 recorded calls | |
| [json-server](docs/real-world.md#json-server) | the whole server, as a 5.3 MB Rust binary | 514/514 recorded requests | `GET /posts`: 19.7k to 115.0k requests/s |
| [Fuse.js](docs/real-world.md#fusejs) | fuzzy search | 3,414/3,414 | 50,000 strings: **32x** on all cores |
| [vercel/ms](docs/real-world.md#vercelms) | `parse`, `format` | 975/975 | `parse` x100,000 in a batch: **18x** |
| [Maskito](docs/real-world.md#maskito) | input masks, with a JS regex engine checked against V8 | 16,256/16,256 | number mask: **7.6x** per call |

> [!TIP]
> Rust is not automatically faster. A small function called across a bridge one call at a time is often slower than the JIT, and `bench` shows it. Port what is hot, or batch it.

## Supported languages

| Language | Status | Checked on |
| --- | --- | --- |
| TypeScript/JavaScript | Verified | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Verified | CPython's `colorsys` (2,400/2,400 cases) |
| Go | Verified | Go's `path` (2,642/2,642) |
| Ruby | Verified | `shellwords` from Ruby 3.3 (1,617/1,617) |
| Java | Verified | JDK 21 behind a facade (4,492/4,492) |
| C | Verified | ffmpeg's libavutil, glibc |
| C# | Verified | Google.Protobuf (2,941/2,941) |
| PHP | Verified | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Tested | this repository's fixtures |
| PowerShell | Tested | this repository's fixtures |
| Swift | Tested | this repository's fixtures |

**Verified** means ported end to end on real code someone else wrote. **Tested** means covered by this repository's tests on fixtures. Details and dates: [docs/STATUS.md](docs/STATUS.md).

## Commands

| Command | What it does |
| --- | --- |
| `oxidise go -- <workload>` | Profile, bridge the hottest function, record it, hand the port to your agent, gate it, switch it on |
| `oxidise analyze <repo>` | Ranked migration plan: units, readiness, risks, dependencies |
| `oxidise profile <repo> -- <workload>` | What is hot under a real workload |
| `oxidise bridge <repo> <unit>` | Rust crate with bindings for one unit |
| `oxidise record <crate>` | Record what the original returns, throws and prints |
| `oxidise diff <crate>` | Replay every recorded case against the Rust module |
| `oxidise fuzz <crate>` | Fresh inputs through both sides |
| `oxidise bench <crate>` | Time the original and Rust on the recorded cases |
| `oxidise gate <crate>` | The definition of done |
| `oxidise enable` / `disable <crate>` | Switch callers to Rust, or back |
| `oxidise app <record\|front-door\|wire\|replay\|lift\|drift>` | Port a whole CLI or server |
| `oxidise obligations <repo>` | What the original offers, and what still blocks `app lift` |
| `oxidise rules <repo> --add "<rule>"` | Behavior you corrected, kept by every later port |
| `oxidise map <repo>` | Every unit, its crate, cases and last diff |
| `oxidise report <crate>` | `REPORT.md` and a card for a pull request |
| `oxidise selftest` | Plant wrong ports and check that `diff` and `gate` refuse each |
| `oxidise setup` / `doctor` / `mcp` | Register with agents, check runtimes, serve MCP tools |

Run `oxidise --help` for the full list. Every option is described in [docs/tools.md](docs/tools.md).

## Security and privacy

- Recording runs the original's real code. Work on a copy, and point a server at a test database.
- `record --sandbox` and `app record --sandbox` run it with no network, the repository read-only and a CPU limit (`sandbox-exec` on macOS, `bubblewrap` on Linux).
- The CLI, the MCP server and the skill send none of your code, recordings or results anywhere. The network is used only by what you or your agent run: Cargo, the package managers your original needs, and the RustSec database when `gate` runs `cargo deny` or `cargo audit`.

Details: [docs/privacy.md](docs/privacy.md) and [SECURITY.md](SECURITY.md).

## Documentation

| Topic | Where |
| --- | --- |
| Install, agents, CI, development | [docs/install.md](docs/install.md) |
| Concepts and the full loop | [docs/how-it-works.md](docs/how-it-works.md) |
| Porting step by step | [docs/porting-guide.md](docs/porting-guide.md) and [docs/rollout.md](docs/rollout.md) |
| Whole apps | [docs/whole-apps.md](docs/whole-apps.md) |
| Every command and MCP tool | [docs/tools.md](docs/tools.md) |
| Inputs and value types | [docs/inputs.md](docs/inputs.md) and [docs/types.md](docs/types.md) |
| Language support | [docs/languages.md](docs/languages.md) and [docs/STATUS.md](docs/STATUS.md) |
| Known pitfalls | [docs/pitfalls.md](docs/pitfalls.md) |
| Questions | [docs/faq.md](docs/faq.md) |
| Design decisions | [DECISIONS.md](DECISIONS.md) |
| Other languages | [docs/translations.md](docs/translations.md) |
