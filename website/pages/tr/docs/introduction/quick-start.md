---
title: Hızlı başlangıç
description: oxidise'i kurun, kodlama ajanınıza kaydedin ve döngüyü ilk birim üzerinde çalıştırın.
---

# Hızlı başlangıç

## Kurulumu ajanınıza bırakın

Bunu Claude Code, Codex, Cursor veya Gemini CLI'a yapıştırın:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Ya da kendiniz kurun

::: tabs
== cargo
```sh
cargo install oxidise   # crates.io'dan
oxidise setup           # Claude Code, Codex, Cursor ve Gemini CLI'a kaydeder
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Henüz Rust toolchain'iniz yok mu? macOS, Linux ve Windows için hazır derlenmiş binary'ler her GitHub release'e eklenmiştir; JavaScript projeleri için npm aynı binary'yi kurar.

`setup`, bulduğu her ajana MCP sunucusunu ekler ve iş akışı skill'ini ajanın skill'leri okuduğu yere kurar. Neleri değiştirdiği için bkz. [Ajanınızı kurun](/docs/introduction/agents).

## Ajanınıza sorun

- *"Bu CLI'ı oxidise ile baştan sona Rust'ta yeniden yaz ve aynı davrandığını kanıtla."*
- *"Bu arama yavaş geliyor. oxidise ile profilini çıkar ve sıcak döngüyü Rust'a taşı."*
- *"`src/parser/`'ın oxidise ile Rust'a geçişini planla; ilk birimi port et ve kanıtla."*
- *"`rust/text-rs` içindeki Rust portunu orijinaline karşı benchmark'la ve yayınlamaya değer mi söyle."*

## Ya da adımları kendiniz çalıştırın

x18n'in `fuzzyScore` fonksiyonu üzerinde adımlar: `profile` sıcak döngüyü bulur, `bridge --batch` crate'i üretir, `gate` geçer ve benchmark onu TypeScript ile karşılaştırır.

```sh
oxidise profile . -- node bench.mjs              # sıcak olan ne, onu kim çağırıyor
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# src/port.rs'i yazın (ya da ajanınıza yazdırın), ardından:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # kaydedilen her vaka eşleşmeli
oxidise bench rust/fuzzy-rs                      # daha mı hızlı? karar söyler
oxidise gate rust/fuzzy-rs                       # bitti demek, bunun geçmesi demek
```

Her adım [Döngü](/docs/concepts/the-loop) sayfasında açıklanır.

::: tip Bir şey eksik olduğunda
Bir runtime, ajan kurulumu ya da MCP sunucusu eksik veya güncel olmadığı için bir adım başarısız olursa [`oxidise doctor`](/docs/introduction/doctor) çalıştırın.
:::
