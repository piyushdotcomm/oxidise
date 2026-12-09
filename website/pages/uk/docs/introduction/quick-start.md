---
title: Швидкий старт
description: Встановіть oxidise, зареєструйте його у своєму агенті для програмування і пройдіть цикл на першому модулі.
---

# Швидкий старт

## Нехай агент встановить його

Вставте це в Claude Code, Codex, Cursor або Gemini CLI:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Або встановіть самі

::: tabs
== cargo
```sh
cargo install oxidise   # з crates.io
oxidise setup           # реєструє його в Claude Code, Codex, Cursor і Gemini CLI
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Ще немає тулчейну Rust? Готові бінарники для macOS, Linux і Windows додано до кожного релізу на GitHub, а для проєктів на JavaScript npm встановлює той самий бінарник.

`setup` додає сервер MCP до кожного агента, якого знаходить, і встановлює навичку робочого процесу туди, звідки агент читає навички. Що саме він змінює, див. у [Налаштування агента](/docs/introduction/agents).

## Попросіть агента

- *"Перепиши цей CLI на Rust за допомогою oxidise, від початку до кінця, і доведи, що він поводиться так само."*
- *"Цей пошук здається повільним. Профілюй його через oxidise і перенеси гарячий цикл у Rust."*
- *"Сплануй міграцію `src/parser/` на Rust з oxidise; портуй перший модуль і доведи, що він правильний."*
- *"Прожени бенчмарк порту Rust у `rust/text-rs` проти оригіналу і скажи, чи варто його випускати."*

## Або пройдіть кроки самі

Кроки на `fuzzyScore` з x18n: `profile` знаходить гарячий цикл, `bridge --batch` генерує крейт, `gate` проходить, а бенчмарк порівнює результат із TypeScript.

```sh
oxidise profile . -- node bench.mjs              # що гаряче і хто це викликає
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# напишіть src/port.rs (або доручіть агенту), потім:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # кожен записаний випадок має збігатися
oxidise bench rust/fuzzy-rs                      # швидше? скаже вердикт
oxidise gate rust/fuzzy-rs                       # готово означає, що це проходить
```

Кожен крок пояснено в розділі [Цикл](/docs/concepts/the-loop).

::: tip Коли чогось бракує
Якщо крок падає через те, що середовища виконання, налаштування агента чи сервера MCP немає або вони застарілі, запустіть [`oxidise doctor`](/docs/introduction/doctor).
:::
