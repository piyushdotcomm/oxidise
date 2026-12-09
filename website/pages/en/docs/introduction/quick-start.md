---
title: Quick start
description: Install oxidise, register it with your coding agent, and run the loop on a first unit.
---

# Quick start

## Let your agent install it

Paste this into Claude Code, Codex, Cursor, Gemini CLI or OpenCode:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Or install it yourself

::: tabs
== cargo
```sh
cargo install oxidise   # from crates.io
oxidise setup           # registers it with Claude Code, Codex, Cursor, Gemini CLI and OpenCode
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

No Rust toolchain yet? Prebuilt binaries for macOS, Linux and Windows are attached to each GitHub release, and for JavaScript projects npm installs the same binary.

`setup` adds the MCP server to each agent it finds and installs the workflow skill where the agent reads skills. See [Set up your agent](/docs/introduction/agents) for what it changes.

## Ask your agent

- *"Rewrite this CLI in Rust with oxidise, end to end, and prove it behaves the same."*
- *"This search feels slow. Profile it with oxidise and move the hot loop to Rust."*
- *"Plan a migration of `src/parser/` to Rust with oxidise; port the first unit and prove it."*
- *"Bench the Rust port in `rust/text-rs` against the original and tell me whether to ship it."*

## Or run the steps yourself

The steps on x18n's `fuzzyScore`: `profile` finds the hot loop, `bridge --batch` generates the crate, `gate` passes, and the benchmark compares it with the TypeScript.

```sh
oxidise profile . -- node bench.mjs              # what is hot, and who calls it
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# write src/port.rs (or let your agent), then:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # every recorded case must match
oxidise bench rust/fuzzy-rs                      # faster? the verdict says
oxidise gate rust/fuzzy-rs                       # done means this passes
```

Each step is explained in [The loop](/docs/concepts/the-loop).

::: tip When something is missing
If a step fails because a runtime, the agent setup or the MCP server is missing or out of date, run [`oxidise doctor`](/docs/introduction/doctor).
:::
