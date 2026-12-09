<p align="center">
  <a href="https://oxidise.dev/">
    <img src="assets/logo.png" width="140" height="140" alt="Le crabe de oxidise">
  </a>
</p>

<h1 align="center">Oxidise</h1>

<p align="center">
Réécrivez votre application en Rust, et prouvez qu'elle se comporte toujours de la même façon.
</p>

<p align="center"><b>Documentation:</b> <a href="https://oxidise.dev/fr">https://oxidise.dev/fr</a></p>

<p align="center"><a href="translations.md">🌐 Autres langues</a></p>

<p align="center"><sub>Cette traduction est maintenue par la communauté et peut être en retard sur le <a href="../README.md">README anglais</a>.</sub></p>

## Démarrage rapide

Collez ceci dans votre agent de code :

```text
Install Oxidise with npm i -g oxidise, then run oxidise setup. Run oxidise go -- <slow command of this app> and finish the port until oxidise gate passes.
```

Ou installez-le vous-même :

```sh
cargo install oxidise   # ou : npm install -g oxidise
oxidise setup           # l'ajoute à Claude Code, Codex, Cursor, Gemini CLI et OpenCode
oxidise doctor          # vérifie les runtimes dont votre original a besoin, avec le correctif pour chacun
```

Ou avec un gestionnaire de paquets (le `.deb` est joint à chaque version publiée ; plus de détails dans [installation](install.md#package-managers)) :

```sh
brew install piyushdotcomm/tap/oxidise                              # macOS, Linux
scoop bucket add piyushdotcomm https://github.com/piyushdotcomm/scoop-bucket  # Windows
scoop install piyushdotcomm/oxidise
sudo apt install ./oxidise_*_amd64.deb                           # Debian, Ubuntu
nix run github:piyushdotcomm/oxidise                                # Nix
```

> [!WARNING]
> L'enregistrement exécute le vrai code de l'original. Travaillez sur une copie, et pointez un serveur vers une base de données de test.
> `record --sandbox` et `app record --sandbox` l'exécutent sans réseau, avec le dépôt en lecture seule et une limite de CPU (sandbox-exec sous macOS, bubblewrap sous Linux ; `doctor` vérifie sa présence). Il n'y a pas de limite de mémoire sous macOS, et le chemin Linux n'a pas encore été exécuté (voir [STATUS.md](STATUS.md)).

> [!TIP]
> **Agents :** lisez [oxidise.dev/llms.txt](https://oxidise.dev/llms.txt) pour les étapes d'installation, toutes les commandes et le flux de portage.

## Comment ça marche

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works/fr-dark.svg">
    <img src="assets/how-it-works/fr-light.svg" width="880" alt="analyze planifie quoi porter ; oxidise go crée le pont, enregistre, laisse votre agent porter et passe par gate, en boucle jusqu'à ce que chaque cas enregistré corresponde ; enable bascule ensuite les appels vers Rust">
  </picture>
</p>

**Ce qui compte comme terminé.** Le comportement, pas vos tests. `record` exécute l'original sur des entrées générées et fournies, et enregistre ce que chaque appel renvoie, lève et affiche. Un portage est terminé quand `gate` passe : chaque cas enregistré correspond (types d'erreur compris), et fmt, clippy, `cargo test`, la vérification `unsafe`, la vérification des stubs et celle des réponses enregistrées collées dans le portage passent toutes. Les messages d'erreur sont ignorés par défaut. `record --messages` les compare dans chaque `diff` et `gate` ultérieur. Go et Swift comparent les messages avec ou sans `--messages`, sauf pour les traps Swift. Vos propres tests tournent aussi.

**Pas une preuve.** Oxidise vérifie qu'un port correspond au programme d'origine sur les cas qu'il a exécutés. [Anneal](https://github.com/google/anneal) prouve du code Rust par rapport à une spécification, par exemple qu'un code `unsafe` est exempt de comportement indéfini. Un port qui garde du `unsafe` peut avoir les deux : quand Anneal est installé, `gate` le lance et affiche une ligne `anneal`.

**Vos tests deviennent des cas.** `record --from-tests -- npx jest` (ou `pytest`) exécute la propre suite de l'original et enregistre chaque appel qu'elle fait à l'unité. `--pin-clock` fige l'horloge et les nombres aléatoires des deux côtés, pour que le code qui dépend de la date puisse correspondre.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-app-dark.svg">
    <img src="assets/how-it-works-app-light.svg" width="880" alt="Porter une application entière : analyze la planifie, vous tranchez les décisions, app record capture son vrai comportement, la porte d'entrée exécute Rust devant l'original, les unités passent une par une jusqu'à ce que plus rien ne retombe sur l'original, puis lift laisse une application en pur Rust">
  </picture>
</p>

**Applications entières : CLI et serveurs.** `app record` enregistre une CLI (code de sortie, stdout, stderr, fichiers écrits) ou, avec `--http`, les réponses d'un serveur à chaque requête. `app front-door` crée `rust/app`, un binaire Rust qui prend le point d'entrée et confie à l'original tout ce qui n'est pas encore porté. `app wire` fait passer les unités une par une, `app replay` doit rester à 100 % pendant que le taux de repli descend à zéro, et `app lift` laisse une application en pur Rust.

**Les effets de bord comptent.** Un portage qui oublie d'envoyer le webhook ou l'e-mail doit échouer. `app record --effects http,smtp` (ou `--effect-env WEBHOOK_URL=http-url`) dirige l'application vers des doublures locales qui enregistrent chaque appel et chaque mail sortants, et `--db-dump "sqlite3 app.db .dump"` enregistre la base de données après chaque requête ; le rejeu vérifie que le portage fait de même.

**Ce qu'attend `app lift`.** `oxidise obligations <repo>` liste ce que l'original offre (exports, commandes, flags, routes, variables d'environnement, les endroits où il échoue exprès), et `--evidence` relie chaque élément aux cas enregistrés qui l'exercent. `obligations --check` indique ce qui bloque encore `app lift` : un élément qu'aucun cas n'exerce, une famille que personne n'a attestée, un fichier attendu avec une ligne `...`, un repli pris par la porte d'entrée qu'aucun cas n'explique. Seuls les exports peuvent être listés en entier ; le reste correspond à ce que reconnaissent les détecteurs, et une personne l'atteste (`obligations attest`) ou exempte un élément en donnant une raison (`obligations waive`) ; chaque décision écrit un ADR. Le serveur MCP propose `obligations`, `obligations_check` et `obligations_fallbacks` ; les deux premiers ne font que lire, le troisième n'écrit que s'il reçoit `write` ou `inputs`, et aucun d'eux n'exempte, n'atteste ni ne lie un cas à une obligation : la décision vous revient. Un portage fait avec une version antérieure s'arrête à son prochain `app lift` jusqu'à ce que `obligations <repo> --check` ne liste plus rien.

**L'original continue de changer ?** `app drift` rejoue l'original face à son enregistrement et liste ce qui répond désormais différemment, et la [GitHub Action](install.md#in-ci) lance `gate` à chaque push.

**C'est vous qui décidez.** Quand vous corrigez le comportement du portage, `rules --add "<rule>"` le conserve, et chaque prompt d'agent suivant l'inclut. Tout ce qu'écrit oxidise se trouve dans `<repo>/rust/`.

**Rapport ou migration, à vous de choisir.** `analyze` et `profile` ne font que rapporter : un plan classé de ce qu'il faut porter, et de ce qui est chaud sous une vraie charge. Ce sont de simples commandes, donc le rapport ne coûte aucun token. `go` migre une unité : il crée le pont vers la fonction la plus chaude, l'enregistre, confie le portage à votre agent, puis le compile, le compare et le passe à `gate`, et ne l'active que si tout correspond. `go` a besoin de `profile`, il fonctionne donc pour TS/JS, Python, Go, Ruby et Java ; pour TS/JS et Python, il active l'unité sur place (`disable` la désactive à nouveau), et pour les autres il s'arrête après `gate` et `bench`. Les unités PowerShell passent à la main par `bridge`, `record`, `diff`, `gate` et `enable` : `profile` n'exécute pas PowerShell.

**Durée d'une exécution.** Une exécution de `go` porte une unité, avec au plus `--rounds` tours d'agent (3 par défaut) : un pour le portage, puis un par diff ou gate en échec. Une application entière, c'est une exécution par unité, vous pouvez donc vous arrêter après n'importe laquelle.

**Modèle bon marché pour le plan, modèle puissant pour le portage.** Le plan n'a besoin d'aucun modèle. Pour le portage, passez n'importe quelle commande d'agent : `oxidise go --agent "claude --model <model>" -- <workload>`.

**Agents.** `oxidise setup` l'ajoute à Claude Code, Codex, Cursor, Gemini CLI et OpenCode. Tout autre client MCP peut lancer `oxidise mcp`, et le skill s'installe aussi seul avec `npx skills add piyushdotcomm/oxidise` (voir [installation](install.md)).

## Comment Shopify l'a fait

Shopify a réécrit son Storefront Renderer de Ruby vers Rust en environ 90 jours, à temps pour le Black Friday. Des agents ont écrit le Rust, et des exemples enregistrés du comportement de Ruby (qu'ils appellent specs) ont jugé chaque changement : [90 days to Black Friday](https://shopify.engineering/rust) (Logan Martel, décembre 2026). Les chiffres de l'article :

- 20 specs passées le premier jour, plus de 34,000 à la fin ;
- près de 20,000 PR mergées avant le Black Friday ;
- moitié moins de CPU et un temps de réponse médian deux fois plus court qu'avec Ruby, avec un temps de réponse médian du serveur en baisse de 48 % ;
- environ 350 milliards de requêtes sur les cinq jours du Black Friday et du Cyber Monday, sans un seul incident.

Shopify n'a pas utilisé Oxidise. C'est la même approche, packagée pour votre app : les cases enregistrés sont les specs, `diff`, `gate` et `app replay` jugent chaque changement en local, `fuzz --keep`, `shadow` et `app shadow --keep` trouvent les cases que personne n'a écrits, et le front door déplace une unité à la fois, avec un kill switch. Ce que leur article enseigne, et quelle commande fait chaque partie : [guide de portage](porting-guide.md) et [rollout](rollout.md).

## Langages

| Langage | Statut | Contrôlé sur |
| --- | --- | --- |
| TypeScript/JavaScript | Vérifié | ESLint, Prettier, json-server, Fuse.js, vercel/ms, Maskito |
| Python | Vérifié | `colorsys` de CPython (2,400/2,400 cas) |
| Go | Vérifié | `path` de Go (2,642/2,642) |
| Ruby | Vérifié | `shellwords` de Ruby 3.3 (1,617/1,617) |
| Java | Vérifié | JDK 21 derrière une façade (4,492/4,492) |
| C | Vérifié | libavutil de ffmpeg, glibc |
| C# | Vérifié | Google.Protobuf (2,941/2,941) |
| PHP | Vérifié | PEAR `XML_Util` (1,838/1,838) |
| Kotlin | Testé | les fixtures de ce dépôt ; Android sur un téléviseur, 279 cas sur 291 identiques, 12 pas encore examinés |
| PowerShell | Testé | les fixtures de ce dépôt |
| Swift | Testé | les fixtures de ce dépôt |

**Vérifié** signifie porté de bout en bout sur du vrai code écrit par quelqu'un d'autre ; **Testé** signifie couvert par les tests de ce dépôt sur des fixtures. Chaque exécution, avec les dates et la façon dont elle a été vérifiée : [STATUS.md](STATUS.md).

## Commandes

| Commande | Ce qu'elle fait |
| --- | --- |
| `oxidise go -- <workload>` | Profile, crée le pont vers la fonction la plus chaude, l'enregistre, confie le portage à votre agent, le passe à gate, l'active |
| `oxidise analyze <repo>` | Plan de migration classé : unités, maturité, risques, dépendances |
| `oxidise profile <repo> -- <workload>` | Ce qui est chaud sous une vraie charge, et ce qu'il faut porter ou regrouper |
| `oxidise bridge <repo> <unit>` | Crate Rust avec les bindings d'une unité, stubs dans `src/port.rs` |
| `oxidise record <crate>` | Enregistre ce que l'original renvoie, lève et affiche (`--inputs`, `--from-tests`, `--pin-clock`) |
| `oxidise explore <crate>` | Chaque état qu'atteint une classe, chacun par sa plus courte suite d'appels (`--dot` dessine le graphe) |
| `oxidise diff <crate>` | Rejoue chaque cas enregistré face au module Rust |
| `oxidise bench <crate>` | Chronomètre l'original et Rust sur les cas enregistrés, pont compris |
| `oxidise fuzz <crate>` | De nouvelles entrées des deux côtés : ce que l'enregistrement n'a pas couvert |
| `oxidise gate <crate>` | La définition de terminé |
| `oxidise selftest` | Place de mauvais ports dans un dossier temporaire et vérifie que `diff` et `gate` refusent chacun |
| `oxidise enable` / `disable <crate>` | Bascule les appelants vers Rust, ou les ramène |
| `oxidise report <crate>` | `REPORT.md` et une carte pour une pull request |
| `oxidise app record` / `front-door` / `wire` / `replay` / `lift` / `drift` | Porte une CLI ou un serveur entier |
| `oxidise obligations <repo>` | Ce que l'original offre et, avec `--check`, ce qui bloque encore `app lift` |
| `oxidise result <id>` | Lit une partie d'un résultat trop gros pour être donné en entier (`--detail summary` ou `auto` le garde), par JSON pointer, `--match` et pages |
| `oxidise rules <repo> --add "<rule>"` | Comportement que vous avez corrigé, conservé par chaque portage suivant |
| `oxidise map <repo>` | Chaque unité, son crate, ses cas et son dernier diff |
| `oxidise cases <crate>` | Par fonction : cas, part qui a levé une erreur, erreurs les plus fréquentes ; `--stats` ajoute les types de valeur par argument et par résultat ; `--minimize` liste les cas qui n'apportent rien de nouveau |
| `oxidise log <repo>` | Chaque activation ou désactivation, chaque résultat de wire, lift et gate, depuis `rust/audit.jsonl` |
| `oxidise setup` / `doctor` / `mcp` | Installation pour les agents, vérification des runtimes, serveur MCP |

## Licence

[MIT](../LICENSE-MIT) © Oxidise contributors. Les portages et le code généré dans votre dépôt vous appartiennent.
