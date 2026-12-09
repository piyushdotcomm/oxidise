<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="Il granchio di oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Riscrivi la tua applicazione in Rust e dimostra che si comporta ancora allo stesso modo.
</p>

<p align="center"><b>Documentazione:</b> <a href="https://oxidise.dev/it">https://oxidise.dev/it</a></p>

<p align="center"><a href="translations.md">🌐 Altre lingue</a></p>

<p align="center"><sub>Questa traduzione è mantenuta dalla community e può restare indietro rispetto al <a href="../README.md">README in inglese</a>.</sub></p>

## Sponsor

## Avvio rapido

Incolla questo nel tuo agente di programmazione:

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Oppure installalo tu:

```sh
cargo install oxidise   # oppure: npm install -g oxidise
oxidise setup           # lo aggiunge a Claude Code, Codex, Cursor, Gemini CLI e OpenCode
oxidise doctor          # controlla i runtime di cui ha bisogno il tuo originale, con la correzione per ciascuno
```

Oppure con un gestore di pacchetti (il `.deb` è allegato a ogni release; altro in [installazione](install.md#package-managers)):

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> La registrazione esegue il codice reale dell'originale. Lavora su una copia e punta un server a un database di test.
> `record --sandbox` e `app record --sandbox` lo eseguono senza rete, con il repository in sola lettura e con un limite di CPU (sandbox-exec su macOS, bubblewrap su Linux; `doctor` controlla che ci sia). Su macOS non c'è limite di memoria, e il percorso Linux non è ancora stato eseguito (vedi [STATUS.md](STATUS.md)).

> [!TIP]
> **Agenti:** leggete [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) per i passi di installazione, tutti i comandi e il flusso di porting.

## Come funziona

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/it-dark.svg">
    <img src="assets/how-it-works/it-light.svg" width="880" alt="analyze pianifica cosa portare; oxidise go crea il ponte, registra, fa portare il codice al tuo agente e lo fa passare da gate, ripetendo finché ogni caso registrato corrisponde; poi enable passa le chiamate a Rust">
  </picture>
</p>

**Cosa conta come finito.** Il comportamento, non i tuoi test. `record` esegue l'originale su input generati e forniti e salva ciò che ogni chiamata restituisce, lancia e stampa. Un port è finito quando `gate` passa: ogni caso registrato corrisponde (compresi i tipi di errore), e fmt, clippy, `cargo test`, il controllo `unsafe`, il controllo degli stub e quello sulle risposte registrate incollate nel port passano tutti. I messaggi di errore sono ignorati per impostazione predefinita. `record --messages` li confronta in ogni `diff` e `gate` successivo. Go e Swift confrontano i messaggi con o senza `--messages`, tranne che per i trap di Swift. Girano anche i tuoi test.

**Non è una prova formale.** Oxidise verifica che un port corrisponda al programma originale sui casi che ha eseguito. [Anneal](https://github.com/google/anneal) dimostra il codice Rust rispetto a una specifica, ad esempio che il codice `unsafe` sia privo di comportamento indefinito. Un port che mantiene `unsafe` può avere entrambi: se Anneal è installato, `gate` lo esegue e stampa una riga `anneal`.

**I tuoi test diventano casi.** `record --from-tests -- npx jest` (o `pytest`) esegue la suite dell'originale e registra ogni chiamata che fa all'unità. `--pin-clock` fissa l'orologio e i numeri casuali su entrambi i lati, così anche il codice che dipende dalla data può corrispondere.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Portare un'intera applicazione: analyze la pianifica, tu prendi le decisioni, app record cattura il suo comportamento reale, il front door esegue Rust davanti all'originale, le unità passano una alla volta finché nulla ricade sull'originale, poi lift lascia un'applicazione in puro Rust">
  </picture>
</p>

**Applicazioni intere: CLI e server.** `app record` registra una CLI (codice di uscita, stdout, stderr, file scritti) o, con `--http`, le risposte di un server a ogni richiesta. `app front-door` crea `rust/app`, un binario Rust che prende il punto di ingresso e passa all'originale tutto ciò che non è ancora portato. `app wire` sposta le unità una alla volta, `app replay` deve restare al 100% mentre il tasso di fallback scende a zero, e `app lift` lascia un'applicazione in puro Rust.

**Gli effetti collaterali contano.** Un port che dimentica di inviare il webhook o l'email deve fallire. `app record --effects http,smtp` (o `--effect-env WEBHOOK_URL=http-url`) punta l'applicazione verso sostituti locali che registrano ogni chiamata e ogni email in uscita, e `--db-dump "sqlite3 app.db .dump"` registra il database dopo ogni richiesta; il replay controlla che il port faccia lo stesso.

**Cosa aspetta `app lift`.** `oxidise obligations <repo>` elenca ciò che l'originale offre (export, comandi, flag, rotte, variabili d'ambiente, i punti in cui fallisce di proposito), e `--evidence` collega ogni voce ai casi registrati che la esercitano. `obligations --check` dice cosa blocca ancora `app lift`: una voce che nessun caso esercita, una famiglia che nessuno ha attestato, un file atteso con una riga `...`, un fallback preso dal front door che nessun caso spiega. Solo gli export si possono elencare per intero; il resto è ciò che i rilevatori riconoscono, e una persona lo attesta (`obligations attest`) o esenta una voce con una motivazione (`obligations waive`); ogni decisione scrive un ADR. Il server MCP offre `obligations`, `obligations_check` e `obligations_fallbacks`; i primi due leggono soltanto, il terzo scrive solo quando riceve `write` o `inputs`, e nessuno di essi esenta, attesta o lega un caso a un obbligo: decidere spetta a te. Un port fatto con una release precedente si ferma al suo prossimo `app lift` finché `obligations <repo> --check` non elenca più nulla.

**L'originale continua a cambiare?** `app drift` riesegue l'originale contro la sua registrazione ed elenca ciò che ora risponde diversamente, e la [GitHub Action](install.md#in-ci) esegue `gate` a ogni push.

**Decidi tu.** Quando correggi il comportamento del port, `rules --add "<rule>"` lo conserva, e ogni prompt successivo per l'agente lo include. Tutto ciò che oxidise scrive sta in `<repo>/rust/`.

**Report o migrazione, scegli tu.** `analyze` e `profile` si limitano a riferire: un piano ordinato di cosa portare e di cosa è caldo sotto un carico reale. Sono comandi normali, quindi il report non costa token. `go` migra un'unità: crea il ponte verso la funzione più calda, la registra, passa il port al tuo agente, poi lo compila, lo confronta e lo fa passare da `gate`, e lo attiva solo quando tutto corrisponde. `go` ha bisogno di `profile`, quindi funziona per TS/JS, Python, Go, Ruby e Java; per TS/JS e Python attiva l'unità sul posto (`disable` la disattiva di nuovo), per gli altri si ferma dopo `gate` e `bench`. Le unità PowerShell passano a mano da `bridge`, `record`, `diff`, `gate` ed `enable`: `profile` non esegue PowerShell.

**Quanto dura un'esecuzione.** Un'esecuzione di `go` porta un'unità, con al massimo `--rounds` turni dell'agente (3 di default): uno per il port, poi uno per ogni diff o gate fallito. Un'intera applicazione è un'esecuzione per unità, quindi puoi fermarti dopo una qualsiasi.

**Modello economico per il piano, modello potente per il port.** Il piano non richiede alcun modello. Per il port, passa un qualsiasi comando di agente: `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agenti.** `oxidise setup` lo aggiunge a Claude Code, Codex, Cursor, Gemini CLI e OpenCode. Qualsiasi altro client MCP può eseguire `oxidise mcp`, e la skill si installa anche da sola con `npx skills add piyushdotcomm/oxidise` (vedi [installazione](install.md)).

## Come ha fatto Shopify

Shopify ha riscritto il suo Storefront Renderer da Ruby a Rust in circa 90 giorni, in tempo per il Black Friday. Gli agenti hanno scritto il Rust, ed esempi salvati del comportamento di Ruby (li chiamano spec) hanno giudicato ogni modifica: [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, dicembre 2026). I numeri dell'articolo:

- 20 spec superate il primo giorno, più di 34,000 alla fine;
- quasi 20,000 PR unite entro il Black Friday;
- metà della CPU e metà del tempo di risposta mediano di Ruby, con il tempo di risposta mediano del server sceso del 48%;
- circa 350 miliardi di richieste nei cinque giorni di Black Friday e Cyber Monday, senza un solo incidente.

Shopify non ha usato Oxidise. È lo stesso approccio, confezionato per la tua app: i case registrati sono le spec, `diff`, `gate` e `app replay` giudicano ogni modifica in locale, `fuzz --keep`, `shadow` e `app shadow --keep` trovano i case che nessuno ha scritto, e il front door sposta un'unità alla volta, con un kill switch. Cosa insegna il loro articolo e quale comando fa ogni parte: [guida al porting](porting-guide.md) e [rollout](rollout.md).

## Linguaggi

| Linguaggio | Stato | Controllato su |
| --- | --- | --- |
| TypeScript/JavaScript | Verificato | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Verificato | `colorsys` di CPython (2,400/2,400 casi) |
| Go | Verificato | `path` di Go (2,642/2,642) |
| Ruby | Verificato | `shellwords` di Ruby 3.3 (1,617/1,617) |
| Java | Verificato | JDK 21 dietro una facciata (4,492/4,492) |
| C | Verificato | libavutil di ffmpeg, glibc |
| C# | Verificato | Google.Protobuf (2,941/2,941) |
| PHP | Verificato | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Testato | le fixture di questo repository; Android su un televisore, 279 casi su 291 corrispondono, 12 non ancora esaminati |
| PowerShell | Testato | le fixture di questo repository |
| Swift | Testato | le fixture di questo repository |

**Verificato** significa portato da cima a fondo su codice reale scritto da altri; **Testato** significa coperto dai test di questo repository su fixture. Ogni esecuzione, con date e modalità di controllo: [STATUS.md](STATUS.md).

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `oxidise go -- <workload>` | Profila, crea il ponte verso la funzione più calda, la registra, passa il port al tuo agente, lo fa passare da gate, lo attiva |
| `oxidise analyze <repo>` | Piano di migrazione ordinato: unità, prontezza, rischi, dipendenze |
| `oxidise profile <repo> -- <workload>` | Cosa è caldo sotto un carico reale, e cosa portare o raggruppare |
| `oxidise bridge <repo> <unit>` | Crate Rust con i binding per un'unità, stub in `src/port.rs` |
| `oxidise record <crate>` | Registra ciò che l'originale restituisce, lancia e stampa (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Ogni stato che una classe raggiunge, ciascuno con la sua sequenza di chiamate più breve (`--dot` disegna il grafo) |
| `oxidise diff <crate>` | Riesegue ogni caso registrato contro il modulo Rust |
| `oxidise bench <crate>` | Cronometra l'originale e Rust sui casi registrati, ponte incluso |
| `oxidise fuzz <crate>` | Input nuovi su entrambi i lati: ciò che la registrazione non ha coperto |
| `oxidise gate <crate>` | La definizione di finito |
| `oxidise selftest` | Inserisce port sbagliati in una cartella temporanea e verifica che `diff` e `gate` li rifiutino tutti |
| `oxidise enable` / `disable <crate>` | Passa i chiamanti a Rust, o li riporta indietro |
| `oxidise report <crate>` | `REPORT.md` e una scheda per una pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Porta un'intera CLI o un intero server |
| `oxidise obligations <repo>` | Ciò che l'originale offre e, con `--check`, cosa blocca ancora `app lift` |
| `oxidise result <id>` | Legge parte di un risultato troppo grande per darlo intero (`--detail summary` o `auto` lo conserva), per JSON pointer, `--match` e pagine |
| `oxidise rules <repo> --add "<rule>"` | Comportamento che hai corretto, mantenuto da ogni port successivo |
| `oxidise map <repo>` | Ogni unità, il suo crate, i casi e l'ultimo diff |
| `oxidise cases <crate>` | Per funzione: casi, quota che ha lanciato un errore, errori più frequenti; `--stats` aggiunge i tipi di valore per argomento e risultato; `--minimize` elenca i casi che non aggiungono nulla di nuovo |
| `oxidise log <repo>` | Ogni attivazione o disattivazione, ogni risultato di wire, lift e gate, da `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | Installazione per gli agenti, controllo dei runtime, server MCP |

## Licenza

[MIT](../LICENSE-MIT) © Oxidise contributors. I port e il codice generato nel tuo repository sono tuoi.
