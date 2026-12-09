---
title: Жылдам бастау
description: oxidise-ті орнатыңыз, оны кодинг-агентіңізде тіркеңіз және алғашқы бірлікте циклды іске қосыңыз.
---

# Жылдам бастау

## Орнатуды агентке тапсырыңыз

Мынаны Claude Code, Codex, Cursor немесе Gemini CLI ішіне қойыңыз:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Немесе өзіңіз орнатыңыз

::: tabs
== cargo
```sh
cargo install oxidise   # crates.io-дан
oxidise setup           # Claude Code, Codex, Cursor және Gemini CLI ішінде тіркейді
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Rust toolchain әлі жоқ па? macOS, Linux және Windows үшін дайын бинарлық файлдар әр GitHub release бетіне тіркелген, ал JavaScript жобалары үшін npm сол бинарлық файлды орнатады.

`setup` тапқан әр агентке MCP серверді қосады және workflow skill-ін агент skill-дерді оқитын жерге орнатады. Оның нені өзгертетінін [Агентті баптау](/docs/introduction/agents) бетінен қараңыз.

## Агентіңізден сұраңыз

- *"Осы CLI-ды oxidise көмегімен басынан аяғына дейін Rust тілінде қайта жаз және оның дәл солай жұмыс істейтінін дәлелде."*
- *"Бұл іздеу баяу сияқты. Оны oxidise көмегімен профайлда және hot loop-ты Rust-қа көшір."*
- *"oxidise көмегімен `src/parser/` бумасын Rust-қа көшіру жоспарын жаса; бірінші бірлікті порттап, дәлелде."*
- *"`rust/text-rs` ішіндегі Rust портын түпнұсқамен бенчмарк арқылы салыстыр да, оны шығару керек пе, айт."*

## Немесе қадамдарды өзіңіз орындаңыз

x18n-нің `fuzzyScore` функциясындағы қадамдар: `profile` hot loop-ты табады, `bridge --batch` crate-ті генерациялайды, `gate` өтеді, ал бенчмарк оны TypeScript-пен салыстырады.

```sh
oxidise profile . -- node bench.mjs              # не ыстық және оны кім шақырады
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# src/port.rs жазыңыз (немесе агентіңізге тапсырыңыз), содан кейін:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # әр жазылған кейс сәйкес келуі керек
oxidise bench rust/fuzzy-rs                      # жылдамырақ па? вердикт айтады
oxidise gate rust/fuzzy-rs                       # дайын дегеніміз осының өтуі
```

Әр қадам [Цикл](/docs/concepts/the-loop) бетінде түсіндірілген.

::: tip Бірдеңе жетіспесе
Runtime, агент баптауы немесе MCP сервер жоқ не ескірген болғандықтан бір қадам құласа, [`oxidise doctor`](/docs/introduction/doctor) іске қосыңыз.
:::
