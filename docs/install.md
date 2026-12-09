# Install, update and develop

How to install oxidise from source, connect it to your coding agent, run it in CI, and develop it. Back to the [README](../README.md).

> [!NOTE]
> Oxidise is not released yet. There are no packages on crates.io, npm, Homebrew, Scoop or Nix, and no
> `.deb` files. Build it from source as described below.

## Package managers

None yet. The release process (`oxidise package`) can lay out Homebrew, Scoop, Nix, npm and `.deb`
packages, but nothing has been published. Until it is, use the [source install](#install).

## Install

You need a Rust toolchain, 1.97 or newer. From a clone of this repository:

```sh
cargo install --path . --locked
oxidise --version
```

The plugin's MCP config (`plugin/.mcp.json`) starts `oxidise mcp` from PATH, so the binary must be
installed first. `oxidise doctor` says when it is not on PATH.

`record`, `diff` and `bench` run the original in its own runtime: Node 22.6+ for TS (it runs `.ts`
sources directly, adding `--experimental-strip-types` on 22.6 to 22.17), Python 3.9+ for Python
and C (ctypes), Go 1.22+, Ruby 3+, JDK 17+ (`javac` and `java`), `kotlinc` for Kotlin, PHP 8+
with the FFI extension, the .NET SDK (`dotnet`) for C#, PowerShell 7.4+ (`pwsh`), and Swift 5.9+ (`swiftc`, from Xcode or a
Swift toolchain). `profile` passes `--cpu-prof` to a `node` command as arguments when that Node refuses it in `NODE_OPTIONS` (22.14 does); through a wrapper such as `npx` or `npm run` it needs a Node that allows it there (24 does). C also needs a C compiler. wasm bridges also need `rustup target add wasm32-unknown-unknown` and
`cargo install wasm-bindgen-cli --version <the crate's wasm-bindgen version> --locked`; `build` names
the exact version.

### Windows

Native Windows CI uses the `x86_64-pc-windows-msvc` Rust target. Install the stable MSVC
toolchain and Visual Studio Build Tools with the **Desktop development with C++** workload; the
C compiler and linker are required for C bridges and native Rust extensions. Install the runtime
for the source language you are migrating. Python may be available as either `python3` or
`python`; oxidise detects both. The GNU Windows target is not exercised by CI. C units
record and diff only on Linux or macOS (WSL on Windows): the C driver runs each case in a forked
process, and Windows has no fork.

Run the native bridge integration suite from a Developer PowerShell prompt:

```powershell
rustup default stable-x86_64-pc-windows-msvc
cargo test --locked --test native -- --nocapture
```

The suite builds and loads real DLL-backed Node and Python extensions and the supported native
bridges for each runtime present on `PATH`. Missing optional runtimes are reported as skipped;
Cargo, the active Rust standard library, and the MSVC linker are required. If Cargo reports that
it cannot find `std`, reinstall the active target with
`rustup target remove x86_64-pc-windows-msvc` followed by
`rustup target add x86_64-pc-windows-msvc`. If linking fails, run from a Visual Studio Developer
PowerShell and verify that `where.exe link` finds the MSVC linker. Tests use temporary folders,
including a path with spaces and Unicode characters, and remove generated artifacts after a
successful run.

## Agents

An agent needs two things: the MCP server (`oxidise mcp`, every step as a tool) and the
skill in [`skills/oxidise/`](../skills/oxidise) (the workflow in `SKILL.md`, with
`whole-app.md` for a whole app, `new-app.md` for a new app (`new`, `spec approve`, `spec check`)
and one file per language in `languages/`). Every route below still needs the `oxidise` CLI
installed.

### `oxidise setup`

`oxidise setup` registers the MCP server with Claude Code, Codex, Cursor, Gemini CLI and
OpenCode, and copies the skill to `~/.claude/skills/`, `~/.codex/skills/` and
`~/.config/opencode/skills/`. To try it without installing, `npx oxidise@latest setup` sets
each agent to start `npx -y oxidise@<version> mcp`, because npm may clear the copy npx ran.

### Plugins

The repository is a Claude Code plugin marketplace (`.claude-plugin/marketplace.json`); the plugin
carries the skill and the MCP server:

```sh
claude plugin marketplace add piyushdotcomm/oxidise
claude plugin install oxidise@oxidise
```

The same MCP server and skill ship as a Codex plugin from `.agents/plugins/marketplace.json`
(`codex plugin marketplace add piyushdotcomm/oxidise`, then
`codex plugin add oxidise@oxidise`).

### The skill alone

The [skills CLI](https://github.com/vercel-labs/skills) finds the skill in this repository's
`skills/` folder and copies the whole folder, `languages/` included:

```sh
npx skills add piyushdotcomm/oxidise                    # into this project, for the agents it detects
npx skills add piyushdotcomm/oxidise -g -a claude-code   # into ~/.claude/skills/, for one agent
```

Or copy [`skills/oxidise/`](../skills/oxidise) yourself, as a whole folder named
`oxidise`, into a folder the agent reads. One copy in `~/.agents/skills/` reaches Codex,
Cursor, GitHub Copilot, Gemini CLI and OpenCode.

| Agent | Your home folder | A project |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Cursor | `~/.cursor/skills/`, `~/.agents/skills/` (also reads `~/.claude/skills/`, `~/.codex/skills/`) | `.cursor/skills/`, `.agents/skills/` |
| GitHub Copilot | `~/.copilot/skills/`, `~/.agents/skills/` | `.github/skills/`, `.claude/skills/`, `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/`, `~/.agents/skills/` | `.gemini/skills/`, `.agents/skills/` |
| OpenCode | `~/.config/opencode/skills/`, `~/.claude/skills/`, `~/.agents/skills/` | `.opencode/skills/`, `.claude/skills/`, `.agents/skills/` |

The folders come from each agent's skills documentation (checked 2026-11-27); the skills CLI
route from its documentation and source (version 1.3.7), not from a run.

### The MCP server by hand

To add the MCP server to one project (`.mcp.json`):

```json
{ "mcpServers": { "oxidise": { "command": "oxidise", "args": ["mcp"] } } }
```

OpenCode takes a local server under `mcp.servers` and the whole argv in one `command` array, in
`~/.config/opencode/opencode.json` (an older file that lists servers directly under `mcp` keeps
that shape):

```json
{
  "mcp": {
    "servers": {
      "oxidise": { "type": "local", "command": ["oxidise", "mcp"] }
    }
  }
}
```

Every tool, its parameters and what it may touch: [docs/tools.md](tools.md). The server also
offers two prompts, `port_unit` and `port_whole_app`, built from the skill.

The server also serves the skill itself through MCP's skills extension
(`io.modelcontextprotocol/skills`): `skills/list` and `skills/get` describe it at
`skill://oxidise/SKILL.md`, and `resources/read` returns `SKILL.md`, `whole-app.md`,
`new-app.md` and each `languages/` file. A client that supports the extension (VS Code shows
server skills as slash commands) gets the skill from the MCP server alone, with no plugin and no
copied files.

### Cloud sessions

A cloud agent session (Claude Code on the web, Codex cloud) starts from a fresh container, and the
MCP server in `.mcp.json` fails with `Executable not found in $PATH` until `oxidise` is
installed there. Install it in the environment's setup script, which runs before the session
starts:

```sh
git clone https://github.com/piyushdotcomm/oxidise.git oxidise && cargo install --path oxidise --locked   # a few minutes
```

`oxidise doctor` then lists the runtimes the port needs that the container lacks.

## In CI

The repository is also a GitHub Action that runs `oxidise gate` on each crate and fails the
job when any of them fails, so a port cannot drift from the original unnoticed. The runner needs
Rust, plus the runtime of the original (Node is already on GitHub's images). The `uses:` line below
works once the repository is published on GitHub:

```yaml
- uses: actions/checkout@v4
- uses: piyushdotcomm/oxidise@main
  with:
    crates: |
      rust/parse-rs
      rust/format-rs
```

`version` picks the npm version to install (default `latest`).

## Development

```sh
cargo test                        # unit tests, fixture repo, record/diff/shadow loop (needs node), app record/replay per language
cargo clippy --all-targets -- -D warnings
cargo fmt
scripts/test-area.sh gate         # one area's suites; with no area, the list
```

A debug build (`cargo build`) is enough to try a change on a real port, and some tests fail for
reasons of the machine (root, `JAVA_TOOL_OPTIONS`, a POSIX locale): see "A fast loop" in
[CONTRIBUTING.md](../CONTRIBUTING.md#a-fast-loop), or `oxidise explain dev`.

Design choices and their reasons: [DECISIONS.md](../DECISIONS.md).

## Update or remove

```sh
git pull && cargo install --path . --locked --force   # update, from a clone
oxidise setup                                         # refresh agent settings
oxidise setup --remove && cargo uninstall oxidise     # remove
```

`setup --remove` takes out only oxidise's entries; the copies it saved
(`<file>.oxidise.bak`) stay until you delete them.
