---
title: Быстрый старт
description: Установите oxidise, зарегистрируйте его в своём агенте разработки и пройдите цикл на первом модуле.
---

# Быстрый старт

## Пусть агент установит его сам

Вставьте это в Claude Code, Codex, Cursor или Gemini CLI:

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Или установите сами

::: tabs
== cargo
```sh
cargo install oxidise   # из crates.io
oxidise setup           # регистрирует его в Claude Code, Codex, Cursor и Gemini CLI
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Ещё нет тулчейна Rust? Готовые бинарники для macOS, Linux и Windows прикреплены к каждому релизу на GitHub, а для JavaScript-проектов npm устанавливает тот же бинарник.

`setup` добавляет MCP-сервер в каждый найденный агент и устанавливает навык рабочего процесса туда, откуда агент читает навыки. Что именно он меняет, описано в разделе [Настройка агента](/docs/introduction/agents).

## Попросите агента

- *«Перепиши этот CLI на Rust с помощью oxidise от начала до конца и докажи, что он ведёт себя так же.»*
- *«Этот поиск ощущается медленным. Профилируй его через oxidise и перенеси горячий цикл в Rust.»*
- *«Спланируй миграцию `src/parser/` на Rust с oxidise; портируй первый модуль и докажи, что он работает.»*
- *«Сравни производительность Rust-порта в `rust/text-rs` с оригиналом и скажи, стоит ли его выкатывать.»*

## Или выполните шаги сами

Шаги на `fuzzyScore` из x18n: `profile` находит горячий цикл, `bridge --batch` генерирует крейт, `gate` проходит, а бенчмарк сравнивает результат с TypeScript.

```sh
oxidise profile . -- node bench.mjs              # что тормозит и кто это вызывает
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# напишите src/port.rs (или поручите агенту), затем:
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # каждый записанный кейс должен совпасть
oxidise bench rust/fuzzy-rs                      # стало быстрее? вердикт покажет
oxidise gate rust/fuzzy-rs                       # готово, когда эта проверка пройдена
```

Каждый шаг объясняется в разделе [Цикл работы](/docs/concepts/the-loop).

::: tip Если чего-то не хватает
Если шаг падает из-за того, что среда выполнения, настройка агента или MCP-сервер отсутствуют или устарели, запустите [`oxidise doctor`](/docs/introduction/doctor).
:::
