---
title: Schnellstart
description: Installiere oxidise, registriere es bei deinem Coding-Agent und durchlaufe den Ablauf mit einer ersten Unit.
---

# Schnellstart

## Lass deinen Agent es installieren

Füge das in Claude Code, Codex, Cursor oder Gemini CLI ein:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Oder installiere es selbst

::: tabs
== cargo
```sh
cargo install oxidise   # von crates.io
oxidise setup           # registriert es bei Claude Code, Codex, Cursor und Gemini CLI
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Noch keine Rust-Toolchain? Vorkompilierte Binaries für macOS, Linux und Windows hängen an jedem GitHub-Release, und für JavaScript-Projekte installiert npm dieselbe Binary.

`setup` fügt den MCP-Server bei jedem gefundenen Agent hinzu und installiert den Workflow-Skill dort, wo der Agent Skills liest. Was es ändert, steht unter [Agent einrichten](/docs/introduction/agents).

## Frag deinen Agent

- *„Schreib diese CLI mit oxidise komplett in Rust neu und beweise, dass sie sich gleich verhält.“*
- *„Diese Suche fühlt sich langsam an. Profiliere sie mit oxidise und verlege die heiße Schleife nach Rust.“*
- *„Plane eine Migration von `src/parser/` nach Rust mit oxidise; portiere die erste Unit und beweise sie.“*
- *„Benchmarke die Rust-Portierung in `rust/text-rs` gegen das Original und sag mir, ob ich sie ausliefern soll.“*

## Oder führe die Schritte selbst aus

Die Schritte an x18ns `fuzzyScore`: `profile` findet die heiße Schleife, `bridge --batch` erzeugt das Crate, `gate` besteht, und der Benchmark vergleicht es mit dem TypeScript.

```sh
oxidise profile . -- node bench.mjs              # was heiß ist und wer es aufruft
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# src/port.rs schreiben (oder den Agent lassen), dann:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # jeder aufgezeichnete Fall muss übereinstimmen
oxidise bench rust/fuzzy-rs                      # schneller? das Urteil sagt es
oxidise gate rust/fuzzy-rs                       # fertig heißt: das besteht
```

Jeder Schritt wird in [Der Ablauf](/docs/concepts/the-loop) erklärt.

::: tip Wenn etwas fehlt
Schlägt ein Schritt fehl, weil eine Runtime, die Agent-Einrichtung oder der MCP-Server fehlt oder veraltet ist, führe [`oxidise doctor`](/docs/introduction/doctor) aus.
:::
