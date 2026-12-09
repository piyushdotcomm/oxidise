<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="El cangrejo de oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Reescribe tu aplicación en Rust y demuestra que sigue comportándose igual.
</p>

<p align="center"><b>Documentación:</b> <a href="https://oxidise.dev/es">https://oxidise.dev/es</a></p>

<p align="center"><a href="translations.md">🌐 Otros idiomas</a></p>

<p align="center"><sub>Esta traducción la mantiene la comunidad y puede quedarse atrás respecto al <a href="../README.md">README en inglés</a>.</sub></p>

## Patrocinadores

## Inicio rápido

Pega esto en tu agente de código:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

O instálalo tú mismo:

```sh
cargo install oxidise   # o: npm install -g oxidise
oxidise setup           # lo añade a Claude Code, Codex, Cursor, Gemini CLI y OpenCode
oxidise doctor          # comprueba los runtimes que necesita tu original, con la solución para cada uno
```

O con un gestor de paquetes (el `.deb` viene en cada versión publicada; más en [instalación](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> Grabar ejecuta el código real del original. Trabaja sobre una copia y apunta un servidor a una base de datos de pruebas.
> `record --sandbox` y `app record --sandbox` lo ejecutan sin red, con el repositorio en solo lectura y con un límite de CPU (sandbox-exec en macOS, bubblewrap en Linux; `doctor` comprueba que esté disponible). En macOS no hay límite de memoria, y la ruta de Linux aún no se ha ejecutado (ver [STATUS.md](STATUS.md)).

> [!TIP]
> **Agentes:** lee [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) para los pasos de instalación, todos los comandos y el flujo de migración.

## Cómo funciona

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/es-dark.svg">
    <img src="assets/how-it-works/es-light.svg" width="880" alt="analyze planifica qué portar; oxidise go crea el puente, graba, deja que tu agente porte y lo pasa por gate, repitiendo hasta que todos los casos grabados coinciden; luego enable cambia las llamadas a Rust">
  </picture>
</p>

**Qué cuenta como terminado.** El comportamiento, no tus tests. `record` ejecuta el original con entradas generadas y dadas, y guarda lo que cada llamada devuelve, lanza e imprime. Un porte está terminado cuando `gate` pasa: todos los casos grabados coinciden (incluidos los tipos de error), y fmt, clippy, `cargo test`, la comprobación de `unsafe`, la de stubs y la de respuestas grabadas pegadas en el porte pasan todas. Los mensajes de error se ignoran por defecto. `record --messages` los compara en cada `diff` y `gate` posterior. Go y Swift comparan los mensajes con o sin `--messages`, salvo en los traps de Swift. Tus propios tests también se ejecutan.

**No es una prueba formal.** Oxidise comprueba que un port coincide con el programa original en los casos que ejecutó. [Anneal](https://github.com/google/anneal) demuestra código Rust frente a una especificación, por ejemplo que el código `unsafe` está libre de comportamiento indefinido. Un port que conserva `unsafe` puede tener ambas cosas: si Anneal está instalado, `gate` lo ejecuta y muestra una línea `anneal`.

**Tus tests se convierten en casos.** `record --from-tests -- npx jest` (o `pytest`) ejecuta la propia suite del original y graba cada llamada que hace a la unidad. `--pin-clock` fija el reloj y los números aleatorios en ambos lados, para que el código que depende de la fecha pueda coincidir.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Portar una aplicación entera: analyze la planifica, tú tomas las decisiones, app record captura su comportamiento real, la puerta de entrada ejecuta Rust delante del original, las unidades pasan una a una hasta que nada recurre al original, y lift deja una aplicación en Rust puro">
  </picture>
</p>

**Aplicaciones enteras: CLIs y servidores.** `app record` graba una CLI (código de salida, stdout, stderr, archivos escritos) o, con `--http`, las respuestas de un servidor a cada petición. `app front-door` genera `rust/app`, un binario de Rust que se queda con el punto de entrada y pasa al original todo lo que aún no está portado. `app wire` traslada las unidades de una en una, `app replay` debe mantenerse al 100 % mientras la tasa de fallback baja a cero, y `app lift` deja una aplicación en Rust puro.

**Los efectos secundarios cuentan.** Un porte que olvida enviar el webhook o el correo debe fallar. `app record --effects http,smtp` (o `--effect-env WEBHOOK_URL=http-url`) apunta la aplicación a sustitutos locales que graban cada llamada y cada correo salientes, y `--db-dump "sqlite3 app.db .dump"` graba la base de datos después de cada petición; el replay comprueba que el porte hace lo mismo.

**Lo que espera `app lift`.** `oxidise obligations <repo>` lista lo que ofrece el original (exportaciones, comandos, flags, rutas, variables de entorno, los puntos donde falla a propósito), y `--evidence` enlaza cada elemento con los casos grabados que lo ejercitan. `obligations --check` dice qué bloquea todavía `app lift`: un elemento que ningún caso ejercita, una familia que nadie ha certificado, un archivo esperado con una línea `...`, un fallback que tomó la puerta de entrada y que ningún caso explica. Solo las exportaciones se pueden listar por completo; el resto es lo que reconocen los detectores, y una persona lo certifica (`obligations attest`) o exime un elemento indicando un motivo (`obligations waive`); cada decisión escribe un ADR. El servidor MCP ofrece `obligations`, `obligations_check` y `obligations_fallbacks`; los dos primeros solo leen, el tercero solo escribe cuando recibe `write` o `inputs`, y ninguno exime, certifica ni vincula un caso a una obligación: decidir queda en tus manos. Un porte hecho con una versión anterior se detiene en su próximo `app lift` hasta que `obligations <repo> --check` no liste nada.

**¿El original sigue cambiando?** `app drift` reproduce el original contra su grabación y lista lo que ahora responde distinto, y la [GitHub Action](install.md#in-ci) ejecuta `gate` en cada push.

**Tú tomas las decisiones.** Cuando corriges el comportamiento del porte, `rules --add "<rule>"` lo conserva, y cada prompt posterior al agente lo incluye. Todo lo que escribe oxidise vive en `<repo>/rust/`.

**Informe o migración, tú eliges.** `analyze` y `profile` solo informan: un plan ordenado de qué portar y de qué está caliente bajo una carga real. Son comandos normales, así que el informe no cuesta tokens. `go` migra una unidad: crea el puente para la función más caliente, la graba, entrega el porte a tu agente, luego lo compila, lo compara y lo pasa por `gate`, y solo lo activa cuando todo coincide. `go` necesita `profile`, así que funciona con TS/JS, Python, Go, Ruby y Java; en TS/JS y Python activa la unidad en su sitio (`disable` la vuelve a desactivar), y en los demás se detiene después de `gate` y `bench`. Las unidades de PowerShell pasan a mano por `bridge`, `record`, `diff`, `gate` y `enable`: `profile` no ejecuta PowerShell.

**Cuánto dura una ejecución.** Una ejecución de `go` porta una unidad, con como máximo `--rounds` turnos del agente (3 por defecto): uno para el porte y luego uno por cada diff o gate que falle. Una aplicación entera es una ejecución por unidad, así que puedes parar después de cualquiera.

**Modelo barato para el plan, modelo potente para el porte.** El plan no necesita modelo. Para el porte, pasa cualquier comando de agente: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agentes.** `oxidise setup` lo añade a Claude Code, Codex, Cursor, Gemini CLI y OpenCode. Cualquier otro cliente MCP puede ejecutar `oxidise mcp`, y la skill también se instala por sí sola con `npx skills add piyushdotcomm/oxidise` (ver [instalación](install.md)).

## Cómo lo hizo Shopify

Shopify reescribió su Storefront Renderer de Ruby a Rust en unos 90 días, a tiempo para el Black Friday. Los agentes escribieron el Rust, y ejemplos guardados del comportamiento de Ruby (ellos los llaman specs) juzgaron cada cambio: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, diciembre de 2026). Con las cifras del artículo:

- 20 specs pasando el primer día, más de 34,000 al final;
- casi 20,000 PR fusionados antes del Black Friday;
- la mitad de CPU y la mitad del tiempo de respuesta mediano que Ruby, con el tiempo de respuesta mediano del servidor un 48% más bajo;
- unos 350 mil millones de solicitudes en los cinco días de Black Friday y Cyber Monday, sin un solo incidente.

Shopify no usó Oxidise. Es el mismo enfoque, empaquetado para tu app: los cases grabados son las specs, `diff`, `gate` y `app replay` juzgan cada cambio en local, `fuzz --keep`, `shadow` y `app shadow --keep` encuentran los cases que nadie escribió, y el front door mueve una unidad cada vez, con un kill switch. Qué enseña su artículo y qué comando hace cada parte: [guía de porting](porting-guide.md) y [rollout](rollout.md).

## Lenguajes

| Lenguaje | Estado | Comprobado con |
| --- | --- | --- |
| TypeScript/JavaScript | Verificado | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Verificado | `colorsys` de CPython (2,400/2,400 casos) |
| Go | Verificado | `path` de Go (2,642/2,642) |
| Ruby | Verificado | `shellwords` de Ruby 3.3 (1,617/1,617) |
| Java | Verificado | JDK 21 detrás de una fachada (4,492/4,492) |
| C | Verificado | libavutil de ffmpeg, glibc |
| C# | Verificado | Google.Protobuf (2,941/2,941) |
| PHP | Verificado | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Probado | los fixtures de este repositorio; Android en un televisor, 279 de 291 casos coincidieron, 12 sin investigar |
| PowerShell | Probado | los fixtures de este repositorio |
| Swift | Probado | los fixtures de este repositorio |

**Verificado** significa portado de principio a fin sobre código real escrito por otra persona; **Probado** significa cubierto por los tests de este repositorio sobre fixtures. Cada ejecución, con fechas y cómo se comprobó: [STATUS.md](STATUS.md).

## Comandos

| Comando | Qué hace |
| --- | --- |
| `oxidise go -- <workload>` | Perfila, crea el puente para la función más caliente, la graba, entrega el porte a tu agente, lo pasa por gate y lo activa |
| `oxidise analyze <repo>` | Plan de migración ordenado: unidades, preparación, riesgos, dependencias |
| `oxidise profile <repo> -- <workload>` | Qué está caliente bajo una carga real, y qué portar o agrupar |
| `oxidise bridge <repo> <unit>` | Crate de Rust con bindings para una unidad, stubs en `src/port.rs` |
| `oxidise record <crate>` | Graba lo que el original devuelve, lanza e imprime (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Cada estado al que llega una clase, cada uno por su secuencia de llamadas más corta (`--dot` dibuja el grafo) |
| `oxidise diff <crate>` | Reproduce cada caso grabado contra el módulo de Rust |
| `oxidise bench <crate>` | Mide el original y Rust en los casos grabados, puente incluido |
| `oxidise fuzz <crate>` | Entradas nuevas por ambos lados: lo que la grabación no cubrió |
| `oxidise gate <crate>` | La definición de terminado |
| `oxidise selftest` | Planta ports incorrectos en una carpeta temporal y comprueba que `diff` y `gate` rechazan cada uno |
| `oxidise enable` / `disable <crate>` | Cambia los llamadores a Rust, o de vuelta |
| `oxidise report <crate>` | `REPORT.md` y una tarjeta para un pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Porta una CLI o un servidor entero |
| `oxidise obligations <repo>` | Lo que ofrece el original y, con `--check`, qué bloquea todavía `app lift` |
| `oxidise result <id>` | Lee parte de un resultado demasiado grande para darlo entero (`--detail summary` o `auto` lo guarda), por JSON pointer, `--match` y páginas |
| `oxidise rules <repo> --add "<rule>"` | Comportamiento que corregiste, conservado en cada porte posterior |
| `oxidise map <repo>` | Cada unidad, su crate, sus casos y su último diff |
| `oxidise cases <crate>` | Por función: casos, proporción que lanzó un error, errores más frecuentes; `--stats` añade los tipos de valor por argumento y resultado; `--minimize` lista los casos que no aportan nada nuevo |
| `oxidise log <repo>` | Cada activación o desactivación y cada resultado de wire, lift y gate, desde `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | Instalación para agentes, comprobación de runtimes, servidor MCP |

## Licencia

[MIT](../LICENSE-MIT) © Oxidise contributors. Los portes y el código generado en tu repositorio son tuyos.
