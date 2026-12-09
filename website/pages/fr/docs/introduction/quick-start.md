---
title: Démarrage rapide
description: Installez oxidise, enregistrez-le auprès de votre agent de code et lancez la boucle sur une première unité.
---

# Démarrage rapide

## Laissez votre agent l'installer

Collez ceci dans Claude Code, Codex, Cursor ou Gemini CLI :

```text
Install oxidise: run `cargo install oxidise`, then `oxidise setup`.
Tell me when to restart you.
```

## Ou installez-le vous-même

::: tabs
== cargo
```sh
cargo install oxidise   # depuis crates.io
oxidise setup           # l'enregistre auprès de Claude Code, Codex, Cursor et Gemini CLI
```
== npm
```sh
npm install -g oxidise
oxidise setup
```
:::

Pas encore de toolchain Rust ? Des binaires précompilés pour macOS, Linux et Windows sont joints à chaque release GitHub, et pour les projets JavaScript, npm installe le même binaire.

`setup` ajoute le serveur MCP à chaque agent qu'il trouve et installe le skill de workflow là où l'agent lit ses skills. Voir [Configurer votre agent](/docs/introduction/agents) pour savoir ce qu'il modifie.

## Demandez à votre agent

- *« Réécris cette CLI en Rust avec oxidise, de bout en bout, et prouve qu'elle se comporte pareil. »*
- *« Cette recherche paraît lente. Profile-la avec oxidise et déplace la boucle chaude en Rust. »*
- *« Planifie une migration de `src/parser/` vers Rust avec oxidise ; porte la première unité et prouve-la. »*
- *« Lance un bench du portage Rust dans `rust/text-rs` contre l'original et dis-moi s'il faut le livrer. »*

## Ou lancez les étapes vous-même

Les étapes sur le `fuzzyScore` de x18n : `profile` trouve la boucle chaude, `bridge --batch` génère la crate, `gate` passe, et le benchmark la compare au TypeScript.

```sh
oxidise profile . -- node bench.mjs              # ce qui est chaud, et qui l'appelle
oxidise bridge . src/fuzzy.ts --batch fuzzyScore:text
# écrivez src/port.rs (ou laissez votre agent le faire), puis :
oxidise record rust/fuzzy-rs && oxidise build rust/fuzzy-rs
oxidise diff rust/fuzzy-rs                       # chaque cas enregistré doit correspondre
oxidise bench rust/fuzzy-rs                      # plus rapide ? le verdict le dit
oxidise gate rust/fuzzy-rs                       # terminé signifie que ceci passe
```

Chaque étape est expliquée dans [La boucle](/docs/concepts/the-loop).

::: tip Quand il manque quelque chose
Si une étape échoue parce qu'un runtime, la configuration de l'agent ou le serveur MCP est absent ou obsolète, lancez [`oxidise doctor`](/docs/introduction/doctor).
:::
