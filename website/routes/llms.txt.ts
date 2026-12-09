import { defineHandler } from 'void'

const BODY = `# Oxidise

> Rewrite an app in Rust one piece at a time, checked against the original at every step. Oxidise records what the original code does (returns, errors, side effects, HTTP responses), then replays every recorded case against the Rust port. A port is switched on only when every case matches. Free and open source (MIT). Verified on real code in TypeScript/JavaScript, Python, Go, Ruby, Java, C, C# and PHP; tested on fixtures in Kotlin, PowerShell and Swift.

## Install

- npm: \`npm install -g oxidise\`
- cargo: \`cargo install oxidise\`
- Then: \`oxidise setup\` registers the MCP server and the workflow skill with Claude Code, Codex, Cursor, Gemini CLI and OpenCode.

## Prompt for a coding agent

Install Oxidise (npm i -g oxidise, or cargo install oxidise) and run oxidise setup. Then run oxidise go -- <the slow command of this app>, and port the function it picks by following TASK.md. Done when every recorded case matches and oxidise gate passes. Work on a copy with a test database, since recording runs the real code.

## Main commands

- \`oxidise go\`: profile a real run and port the slow part end to end
- \`oxidise record <crate>\`: record what the original returns, throws and does
- \`oxidise diff <crate>\`: replay every recorded case against the port
- \`oxidise gate <crate>\`: fail ports with copied answers, unsafe code or missing tests
- \`oxidise app lift\`: turn a whole server into one Rust binary

## Docs

- [Full documentation in one file](https://oxidise.dev/llms-full.txt)
- [Quick start](https://oxidise.dev/docs/introduction/quick-start)
- [Install](https://oxidise.dev/docs/introduction/install)
- [Set up your agent](https://oxidise.dev/docs/introduction/agents)
- [The loop](https://oxidise.dev/docs/concepts/the-loop)
- [Languages](https://oxidise.dev/docs/languages/overview)
- [CLI reference](https://oxidise.dev/docs/reference/cli)
- [Port a whole app](https://oxidise.dev/docs/whole-apps/overview)
- [Porting guide](https://oxidise.dev/docs/guides/porting)
- [Rollout](https://oxidise.dev/docs/guides/rollout)

## Measured results

- Prettier: 128.6 s to 6.9 s on 2,360 files, byte-identical output
- json-server lifted to one Rust binary: 74 MB to 3.5 MB idle memory, 514/514 HTTP cases matching

## Links

- Source: https://github.com/piyushdotcomm/oxidise
- npm: https://www.npmjs.com/package/oxidise
- crates.io: https://crates.io/crates/oxidise
- Contact: hello@oxidise.dev
`

export const GET = defineHandler((c) => c.text(BODY))
