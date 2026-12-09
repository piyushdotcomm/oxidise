---
title: Agent einrichten
description: oxidise setup registriert den MCP-Server und den Workflow-Skill bei Claude Code, Codex, Cursor und Gemini CLI.
---

# Agent einrichten

```sh
oxidise setup
```

`setup` fügt den MCP-Server bei jedem gefundenen Agent hinzu und installiert den Workflow-Skill dort, wo der Agent Skills liest. Deine übrigen Einstellungen bleiben erhalten, du kannst es gefahrlos erneut ausführen, und `--remove` macht es rückgängig.

## Funktioniert mit

| Agent | `oxidise setup` fügt hinzu |
| --- | --- |
| Claude Code | MCP-Server in `~/.claude.json`, Skill in `~/.claude/skills/` |
| Codex | MCP-Server in `~/.codex/config.toml`, Skill in `~/.codex/skills/` |
| Cursor | MCP-Server in `~/.cursor/mcp.json` |
| Gemini CLI | MCP-Server in `~/.gemini/settings.json` |
| Jeder andere MCP-Client | `oxidise mcp` von Hand als stdio-Server hinzufügen (siehe unten) |

Bevor `setup` eine vorhandene Datei ändert, speichert es daneben eine Kopie (`<file>.oxidise.bak`). `setup --remove` entfernt nur die Einträge von oxidise; die gespeicherten Kopien bleiben, bis du sie löschst.

## Der MCP-Server

`oxidise mcp` stellt jeden Schritt als MCP-Tool über stdio bereit: `profile`, `analyze`, `bridge`, `refresh`, `record`, `build`, `diff`, `bench`, `shadow`, `gate` und für eine ganze App `app_record`, `app_replay`, `app_front_door`, `app_wire`, `app_lift`. Jedes Tool, seine Parameter und was es anfassen darf: [MCP-Tools](/docs/reference/mcp-tools). Der Server bietet außerdem zwei Prompts an, `port_unit` und `port_whole_app`, die aus dem Skill erzeugt werden.

So fügst du den MCP-Server stattdessen von Hand für ein einzelnes Projekt hinzu:

**.mcp.json**
```json
{ "mcpServers": { "oxidise": { "command": "oxidise", "args": ["mcp"] } } }
```

## Der Skill

Der Workflow-Skill (`skills/oxidise/SKILL.md`) sagt dem Agent, wie er den Ablauf durchläuft: profilieren, planen und auf Freigabe warten, eine Unit portieren, sie beweisen, sie hinter einem Shadow ausliefern und sie erst dann fertig nennen, wenn `gate` besteht. Für eine ganze App folgt er `whole-app.md`; siehe [Eine ganze App portieren](/docs/whole-apps/overview).

## Claude Code Plugin

```text
/plugin marketplace add piyushdotcomm/oxidise
/plugin install oxidise@oxidise
```

Das Plugin bringt den MCP-Server und den Skill mit; die CLI muss in deinem `PATH` liegen.
