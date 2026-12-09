---
title: Тез баштоо
description: oxidise'ти орнотуп, коддоо агентиңиз менен каттаңыз жана биринчи бирдикте циклди иштетиңиз.
---

# Тез баштоо

## Орнотууну агентиңизге тапшырыңыз

Муну Claude Code, Codex, Cursor же Gemini CLI ичине чаптаңыз:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Же өзүңүз орнотуңуз

::: tabs
== cargo
```sh
cargo install oxidise   # from crates.io
oxidise setup           # registers it with Claude Code, Codex, Cursor and Gemini CLI
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Rust toolchain азырынча жокпу? macOS, Linux жана Windows үчүн даяр бинардык файлдар ар бир GitHub release барагына тиркелген, ал эми JavaScript долбоорлору үчүн npm ошол эле бинардык файлды орнотот.

`setup` тапкан ар бир агентке MCP серверди кошот жана workflow skill'ин агент skill'дерди окуган жерге орнотот. Ал эмнени өзгөртөрүн [Агентиңизди жөндөө](/docs/introduction/agents) барагынан караңыз.

## Агентиңизден сураңыз

- *"Бул CLI'ды oxidise менен башынан аягына чейин Rust тилинде кайра жаз жана анын так ошондой иштээрин далилде."*
- *"Бул издөө жай иштеп жаткандай. Аны oxidise менен профилде жана hot loop'ту Rust'ка көчүр."*
- *"oxidise менен `src/parser/` папкасын Rust'ка көчүрүү планын түз; биринчи бирдикти порттоп, далилде."*
- *"`rust/text-rs` ичиндеги Rust портун түп нуска менен бенчмарк аркылуу салыштыр да, аны чыгаруу керекпи, айт."*

## Же кадамдарды өзүңүз аткарыңыз

x18n'дин `fuzzyScore` функциясындагы кадамдар: `profile` hot loop'ту табат, `bridge --batch` crate'ти генерациялайт, `gate` өтөт, ал эми бенчмарк аны TypeScript менен салыштырат.

```sh
oxidise profile . -- node bench.mjs              # what is hot, and who calls it
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# write src/port.rs (or let your agent), then:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # every recorded case must match
oxidise bench rust/fuzzy-rs                      # faster? the verdict says
oxidise gate rust/fuzzy-rs                       # done means this passes
```

Ар бир кадам [Цикл](/docs/concepts/the-loop) барагында түшүндүрүлөт.

::: tip Бир нерсе жетишпесе
Runtime, агенттин жөндөөлөрү же MCP сервер жок же эскирип калгандыктан кайсы бир кадам ишке ашпай калса, [`oxidise doctor`](/docs/introduction/doctor) буйругун иштетиңиз.
:::
