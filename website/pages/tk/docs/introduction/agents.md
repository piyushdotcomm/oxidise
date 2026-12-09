---
title: Agentiňizi sazlaň
description: oxidise setup MCP serweri we workflow skill-ini Claude Code, Codex, Cursor we Gemini CLI bilen hasaba alýar.
---

# Agentiňizi sazlaň

```sh
oxidise setup
```

`setup` tapan her agentine MCP serweri goşýar we workflow skill-ini agentiň skill-leri okaýan ýerine gurnaýar. Ol beýleki sazlamalaryňyzy saklaýar, ony gaýtadan işletmek howpsuz, `--remove` bolsa ony yzyna gaýtarýar.

## Haýsy agentler bilen işleýär

| Agent | `oxidise setup` näme goşýar |
| --- | --- |
| Claude Code | `~/.claude.json` içinde MCP serwer, `~/.claude/skills/` içinde skill |
| Codex | `~/.codex/config.toml` içinde MCP serwer, `~/.codex/skills/` içinde skill |
| Cursor | `~/.cursor/mcp.json` içinde MCP serwer |
| Gemini CLI | `~/.gemini/settings.json` içinde MCP serwer |
| Islendik başga MCP müşderi | `oxidise mcp` buýrugyny stdio serwer hökmünde el bilen goşuň (aşakda) |

Bar bolan faýly üýtgetmezden öň `setup` onuň nusgasyny ýanynda saklaýar (`<file>.oxidise.bak`). `setup --remove` diňe oxidise-iň ýazgylaryny aýyrýar; onuň saklan nusgalary siz olary pozýançaňyz galýar.

## MCP serwer

`oxidise mcp` her ädimi stdio arkaly MCP guraly hökmünde hödürleýär: `profile`, `analyze`, `bridge`, `refresh`, `record`, `build`, `diff`, `bench`, `shadow`, `gate`, tutuş programma üçin bolsa `app_record`, `app_replay`, `app_front_door`, `app_wire`, `app_lift`. Her gural, onuň parametrleri we onuň nämä degip biljekdigi: [MCP gurallary](/docs/reference/mcp-tools). Serwer şeýle hem skill-den gurlan iki prompt hödürleýär: `port_unit` we `port_whole_app`.

MCP serweri ýeke taslama el bilen goşmak üçin:

**.mcp.json**
```json
{ "mcpServers": { "oxidise": { "command": "oxidise", "args": ["mcp"] } } }
```

## Skill

Workflow skill-i (`skills/oxidise/SKILL.md`) agente aýlawy nähili işletmelidigini aýdýar: profillemek, meýilleşdirmek we tassyklama üçin saklanmak, bir birligi geçirmek, ony subut etmek, ony shadow arkasynda çykarmak we diňe `gate` geçende işi tamamlanan hasaplamak. Tutuş programma üçin ol `whole-app.md` faýlyna eýerýär; [Tutuş programmany geçirmek](/docs/whole-apps/overview) sahypasyna serediň.

## Claude Code plugin-i

```text
/plugin marketplace add piyushdotcomm/oxidise
/plugin install oxidise@oxidise
```

Plugin MCP serweri we skill-i getirýär; CLI siziň `PATH` içiňizde bolmaly.
