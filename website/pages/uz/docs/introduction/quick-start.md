---
title: Tezkor boshlash
description: oxidise'ni o'rnating, uni kodlash agentingizda ro'yxatdan o'tkazing va siklni birinchi birlikda ishga tushiring.
---

# Tezkor boshlash

## O'rnatishni agentingizga topshiring

Buni Claude Code, Codex, Cursor yoki Gemini CLI'ga joylashtiring:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Yoki o'zingiz o'rnating

::: tabs
== cargo
```sh
cargo install oxidise   # crates.io'dan
oxidise setup           # uni Claude Code, Codex, Cursor va Gemini CLI'da ro'yxatdan o'tkazadi
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Hali Rust toolchain'ingiz yo'qmi? macOS, Linux va Windows uchun tayyor binary fayllar har bir GitHub release'ga biriktirilgan, JavaScript loyihalari uchun esa npm xuddi shu binary'ni o'rnatadi.

`setup` topgan har bir agentiga MCP serverni qo'shadi va workflow skill'ini agent skill'larni o'qiydigan joyga o'rnatadi. U nimalarni o'zgartirishini [Agentingizni sozlash](/docs/introduction/agents) sahifasidan ko'ring.

## Agentingizdan so'rang

- *"Bu CLI'ni oxidise bilan boshidan oxirigacha Rust'da qayta yoz va u xuddi shunday ishlashini isbotla."*
- *"Bu qidiruv sekin tuyulyapti. oxidise bilan profilini ol va issiq siklni Rust'ga ko'chir."*
- *"`src/parser/` ni oxidise bilan Rust'ga ko'chirishni rejalashtir; birinchi birlikni port qil va isbotla."*
- *"`rust/text-rs` dagi Rust portini asl nusxaga qarshi benchmark qil va uni chiqarish kerakmi, ayt."*

## Yoki qadamlarni o'zingiz bajaring

x18n'ning `fuzzyScore` funksiyasidagi qadamlar: `profile` issiq siklni topadi, `bridge --batch` crate'ni generatsiya qiladi, `gate` o'tadi va benchmark uni TypeScript bilan solishtiradi.

```sh
oxidise profile . -- node bench.mjs              # nima issiq va uni kim chaqiradi
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# src/port.rs ni yozing (yoki agentingizga yozdiring), so'ng:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # har bir yozib olingan holat mos kelishi kerak
oxidise bench rust/fuzzy-rs                      # tezroqmi? hukm aytadi
oxidise gate rust/fuzzy-rs                       # tayyor degani, bu o'tadi degani
```

Har bir qadam [Sikl](/docs/concepts/the-loop) sahifasida tushuntirilgan.

::: tip Biror narsa yetishmasa
Runtime, agent sozlamalari yoki MCP server yo'qligi yoki eskirganligi sababli biror qadam muvaffaqiyatsiz bo'lsa, [`oxidise doctor`](/docs/introduction/doctor) ni ishga tushiring.
:::
