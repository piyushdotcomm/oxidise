---
title: Sürətli başlanğıc
description: oxidise-i quraşdırın, onu kodlaşdırma agentinizdə qeydiyyatdan keçirin və dövrü ilk vahid üzərində işə salın.
---

# Sürətli başlanğıc

## Quraşdırmanı agentinizə həvalə edin

Bunu Claude Code, Codex, Cursor və ya Gemini CLI-a yapışdırın:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Və ya özünüz quraşdırın

::: tabs
== cargo
```sh
cargo install oxidise   # crates.io-dan
oxidise setup           # Claude Code, Codex, Cursor və Gemini CLI-da qeydiyyatdan keçirir
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Hələ Rust toolchain-iniz yoxdur? macOS, Linux və Windows üçün hazır binary fayllar hər GitHub release-ə əlavə olunub, JavaScript layihələri üçün isə npm eyni binary-ni quraşdırır.

`setup` tapdığı hər agentə MCP serveri əlavə edir və iş axını skill-ini agentin skill-ləri oxuduğu yerə quraşdırır. Nəyi dəyişdiyi üçün bax [Agentinizi qurun](/docs/introduction/agents).

## Agentinizdən istəyin

- *"Bu CLI-ı oxidise ilə başdan-başa Rust-da yenidən yaz və eyni davrandığını sübut et."*
- *"Bu axtarış yavaş görünür. oxidise ilə profilini çıxar və isti dövrü Rust-a köçür."*
- *"`src/parser/`-in oxidise ilə Rust-a miqrasiyasını planlaşdır; ilk vahidi port et və sübut et."*
- *"`rust/text-rs`-dəki Rust portunu orijinala qarşı benchmark et və onu buraxmağa dəyib-dəymədiyini de."*

## Və ya addımları özünüz icra edin

x18n-in `fuzzyScore` funksiyası üzərində addımlar: `profile` isti dövrü tapır, `bridge --batch` crate-i yaradır, `gate` keçir və benchmark onu TypeScript ilə müqayisə edir.

```sh
oxidise profile . -- node bench.mjs              # isti olan nədir və onu kim çağırır
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# src/port.rs-i yazın (və ya agentinizə yazdırın), sonra:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # hər qeydə alınmış hal uyğun gəlməlidir
oxidise bench rust/fuzzy-rs                      # daha sürətlidir? hökm deyəcək
oxidise gate rust/fuzzy-rs                       # hazırdır, yəni bu keçir
```

Hər addım [Dövr](/docs/concepts/the-loop) səhifəsində izah olunur.

::: tip Nəsə çatışmayanda
Addım runtime, agent quraşdırması və ya MCP server çatışmadığı və ya köhnəldiyi üçün uğursuz olarsa, [`oxidise doctor`](/docs/introduction/doctor) işə salın.
:::
