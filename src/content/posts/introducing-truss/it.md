---
title: "Non esiste un artisan schema:show, quindi l'ho costruito io"
date: "2026-07-23T10:00:00.000Z"
template: "post"
draft: false
category: "Laravel"
tags:
  - "PHP"
  - "Laravel"
  - "Developer Tools"
  - "Database"
description: "Un diagramma ER live e zoomabile dello schema reale del database della tua app Laravel, sicuro da eseguire in produzione perché legge solo la struttura, mai le righe."
socialImage: "/images/posts/introducing-truss/cover.jpg"
coverAlt: "Un reticolo di travi in acciaio ripreso dal basso contro un cielo luminoso, con giunti imbullonati che formano una griglia"
pinned: true
lang: it
translationOf: introducing-truss
series:
  slug: "truss"
  order: 1
discussion: "albertoarena/laravel-truss"
---

> **Aggiornamento**: Truss ha ora un sito di documentazione dedicato e una roadmap pubblica. Vedi le note in fondo a questo post per cosa è cambiato dalla pubblicazione.

> **Aggiornamento**: Truss 1.5 aggiunge `truss:doctor`, una revisione deterministica e basata solo sulla struttura del tuo schema, su tredici regole, eseguibile da terminale, CI o dashboard. Leggi di più in [Il dottore dello schema è in ambulatorio](/posts/the-schema-doctor-is-in/it/).

Entri in un progetto. Quaranta tabelle, metà non documentate, e una tabella `posts` che in qualche modo è collegata ad altre tre tabelle che non hai mai visto. Da dove parti?

`php artisan db` ti apre una shell interattiva, e da lì sei di nuovo in balìa del dialetto del tuo database: `.schema` su SQLite, `DESCRIBE` su MySQL, `\d` su Postgres. I comandi `db:show` e `db:table` di Laravel sono un passo avanti, una panoramica delle tue tabelle o delle colonne, indici e chiavi esterne di una singola tabella, stampata direttamente nel terminale. Ma restano comunque una tabella alla volta, in testo. Niente ti mostra la forma dell'insieme: quali tabelle sono davvero collegate, e come, nell'intero schema. Finisci quindi per aprire un client per database attraverso un tunnel SSH, oppure per disegnarti il diagramma a memoria su una lavagna, il che è affidabile quanto sembra.

E questo è il caso facile, quando hai accesso shell. Su staging o produzione, dove ne hai più bisogno perché è lì che lo schema reale si è discostato dalle migration, spesso una shell non ce l'hai. Alcune organizzazioni bloccano SSH del tutto per motivi di compliance, esattamente la situazione di cui ho [scritto sostituendolo con AWS Systems Manager](/posts/beyond-the-bastion-aws-ssm-laravel-artisan/) per eseguire comandi Artisan. Anche con una sessione Run Command in mano, ottieni di nuovo una shell, non un diagramma.

Così ho costruito [Truss](https://github.com/albertoarena/laravel-truss).

## Cosa fa

Truss è un visualizzatore live della struttura del database per Laravel. Scansiona lo schema reale, non i file delle migration, e lo mostra come un diagramma ER scorrevole e zoomabile direttamente dentro la tua app.

- **Diagramma ER live**, renderizzato con Mermaid, di ogni tabella e di come è collegata.
- **Modalità focus**: clicca una tabella per isolarla insieme ai suoi vicini per chiave esterna, centrati ed evidenziati, così non stai a fissare quaranta tabelle per capirne una.
- **Filtro per nome tabella**, e possibilità di alternare i tipi di colonna nativi con etichette in stile Laravel.
- **Pan e zoom in stile mappa**, con auto-fit.
- **Solo struttura, sempre.** Truss legge tabelle, colonne, chiavi e indici. Non interroga mai una singola riga, il che è tutto il punto di poterlo eseguire in un posto che conta.
- **Autonomo**: Mermaid e i font sono inclusi nel package e serviti da esso, quindi funziona offline e sotto una CSP rigida. Nessun CDN, niente che telefoni a casa.
- **In cache e automatico**: lo snapshot si ricostruisce dopo le migration, quindi il diagramma non è mai obsoleto.
- **Esporta l'intero diagramma** come PNG o SVG, esattamente com'è filtrato e messo a fuoco al momento, così finisce dritto in un documento di design o in una PR invece che come screenshot. Sono disponibili anche export per singola tabella come JSON o CSV dal menu di ciascuna tabella, e l'intero schema può essere salvato come dizionario dati in Markdown o come file DBML.

Installalo, visita `/truss`, e ottieni il diagramma. Nessuna configurazione, nessun servizio separato da eseguire.

```bash
composer require albertoarena/laravel-truss
```

Di default è abilitato solo in locale. Per usarlo su staging o produzione lo abiliti esplicitamente e proteggi l'accesso dietro un gate di autorizzazione `viewTruss`, così "sicuro da eseguire in prod" non significa "spalancato in prod".

## Anche da riga di comando

`db:show` e `db:table` ci arrivano vicino, ma restano comunque una tabella alla volta, in testo. `php artisan truss:show` stampa lo stesso snapshot in cache e filtrato che usa il diagramma, come tabella: una riga per ogni tabella del database, con il conteggio delle colonne e delle chiavi esterne, l'intero schema in un colpo solo invece che un pezzo alla volta.

```bash
php artisan truss:show   # l'intero schema come tabella, nel tuo terminale
php artisan truss:open   # oppure vai dritto al diagramma
```

`php artisan truss:open` apre la dashboard nel tuo browser predefinito, rispettando il prefisso della rotta e l'URL dell'app. Stampa comunque l'URL, quindi funziona anche su una porta inoltrata su un host headless senza browser da aprire.

Entrambi i comandi vivono sotto un namespace `truss:` invece che `schema:`. Un package che occupa il namespace `schema:` di Laravel rischia una collisione se il framework dovesse mai spedire un suo `schema:show`, il che è la battuta nel titolo di questo post.

## Provarlo senza installare nulla

Se vuoi curiosarci prima di aggiungerlo a un progetto, c'è una [demo live](https://trussphp.com/demo/) che gira contro uno schema fittizio, direttamente nel browser. Pan, zoom, filtro, focus su una tabella, nessuna installazione richiesta.

## Come si è comportato finora

Ho inserito Truss in alcuni dei miei progetti Laravel da quando l'ho costruito, inclusi alcuni che non toccavo da un po', ed è il modo più rapido con cui mi sono ri-orientato in uno schema che ricordavo solo a metà. Cliccare tra le chiavi esterne in modalità focus batte ricostruire le relazioni dai nomi dei file di migration, ogni volta.

## Per iniziare

La [documentazione](https://trussphp.com) copre installazione, avvio rapido e autorizzazione per ambienti non locali in maggior dettaglio. Richiede PHP 8.2+ e Laravel 12+. C'è anche una [roadmap](https://trussphp.com/roadmap/) pubblica: il prossimo passo è lo schema diff, per vedere cosa è cambiato dall'ultima migration.

Feedback benvenuto, come sempre.

## Note

Il 29 luglio 2026, Truss ha raggiunto la v1.3.1: un dizionario dati e l'export DBML sono arrivati nella v1.3.0, e la v1.3.1 ha limitato l'introspezione dello schema al database della connessione, così un server condiviso non espone più le tabelle di altri database. La documentazione si è anche spostata su un sito dedicato, [trussphp.com](https://trussphp.com), con una [roadmap](https://trussphp.com/roadmap/) pubblica.

Il 31 luglio 2026, Truss ha raggiunto la v1.5.0, aggiungendo `truss:doctor`: una revisione deterministica e basata solo sulla struttura del tuo schema, su tredici regole tra integrità, indici e tipi, eseguibile da terminale, CI o dal nuovo pannello Health della dashboard. Vedi [Il dottore dello schema è in ambulatorio](/posts/the-schema-doctor-is-in/it/).

Il 27 agosto 2026, Truss ha raggiunto la v1.10.0, abbassando la versione minima di PHP da 8.3 a 8.2, il minimo richiesto da Laravel 12 stesso. Include anche le linee guida e una skill per Laravel Boost, e restringe la regola `TRUSS-INT-007` sulle tabelle pivot dopo averla misurata su schemi reali. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.10.0).

Il 1° settembre 2026, Truss ha raggiunto la v1.11.0, aggiungendo `TRUSS-INT-010`: segnala una chiave esterna che punta alla tabella sbagliata quando esiste una tabella il cui nome corrisponde alla colonna, lasciando invece intatti i normali alias (come `parent_id` o `variant_id`). Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.11.0).

Il 2 settembre 2026, Truss ha raggiunto la v1.11.1, correggendo un bug nel popover dei dettagli della dashboard: il limite di altezza rientrava in un intervallo che due browser misurano in modo diverso per lo stesso contenuto, così la nota che spiega perché gli export lato server non sono disponibili poteva scorrere fuori vista in un browser ma non nell'altro. Il limite ora si adatta al contenuto più alto che il popover contiene e non può più superare la finestra in cui è posizionato. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.11.1).

Il 13 settembre 2026, Truss ha raggiunto la v1.12.0, aggiungendo `Truss::payload()`, che restituisce i dati della dashboard (snapshot, diff, report del doctor e flag di cache/baseline) come un semplice array, senza richieste HTTP e senza autorizzazione propria. Il diagramma può ora funzionare con un payload incorporato direttamente nella pagina, in un blocco `<script type="application/json" data-truss-payload>`, con filtri, focus ed etichette dei tipi ancora funzionanti lato client e nessun endpoint dello schema richiesto. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.12.0).

Il 15 settembre 2026, Truss ha raggiunto la v1.13.0, aggiungendo un interruttore **Show hidden tables** che disegna, in tono attenuato, le tabelle nascoste da `excluded_tables`, controllato da una nuova configurazione `reveal_excluded` che lascia la decisione all'operatore invece che al visitatore. Il footer e `truss:show` ora concordano su quanta parte dello schema è a video (`32 of 40 tables`) invece di essere in disaccordo, e i controlli nativi seguono il tema scelto invece di quello del sistema operativo. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.13.0).

Il 18 settembre 2026, Truss ha raggiunto la v1.13.1, correggendo il campo Filter della toolbar che collassava fino a sparire quando la dashboard è incorporata in uno spazio più stretto della finestra, come un pannello Filament. I passaggi responsive della barra interrogavano la finestra invece della propria larghezza, così una barra incorporata poteva misurarsi più larga dello spazio realmente disponibile, e tutto il disavanzo ricadeva sul campo Filter. I passaggi ora seguono la larghezza propria della toolbar. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.13.1).

Il 19 settembre 2026, Truss ha raggiunto la v1.14.0, aggiungendo un formato di export `html`: `php artisan truss:export --format=html --output=schema.html` scrive l'intera dashboard, diagramma, filtro, selettore di focus, pannello structure health, zoom e pan, in un unico file che si apre con un doppio clic, senza server, rete o database. `--mermaid=cdn` sostituisce la copia di Mermaid inclusa nel file con un caricamento da CDN, riducendo il file da megabyte a kilobyte, al prezzo di richiedere una rete per aprirlo. Il formato è disponibile solo da riga di comando: la rotta di export protetta e gli strumenti MCP continuano a servire i sei formati testuali. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.14.0).

Il 25 settembre 2026, Truss ha raggiunto la v1.14.1, correggendo il formato di export `html` in modo che escapi `<` e `>` nel payload che incorpora, così uno schema con nomi o valori predefiniti di colonna che contengono un `</script>` di chiusura non può più uscire dal blocco JSON incorporato. Prima di questa correzione un valore simile troncava silenziosamente il file esportato, o lasciava che il resto del valore venisse interpretato come markup. Solo il formato HTML era interessato; gli altri sei formati di export non sono cambiati. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.14.1).

Il 17 ottobre 2026, Truss ha raggiunto la v1.15.0, aggiungendo `truss.phar`, un binario autonomo che funziona senza Laravel. Legge un database direttamente da una stringa di connessione (`mysql://`, `mariadb://`, `pgsql://` o SQLite), quindi funziona anche per codebase Symfony e PHP puro, per i job di CI e per il database che qualcuno ti ha appena passato. Ha quattro comandi: `truss show`, `truss export`, `truss doctor` e `truss diff`. L'ultimo confronta due database live, per esempio staging con produzione. Export e report del doctor sono identici byte per byte a quelli dei comandi artisan, perché entrambi chiamano lo stesso codice. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.0).

Il 17 ottobre 2026, Truss ha raggiunto la v1.15.1. Il binario ora si installa con Homebrew (`brew install albertoarena/truss/truss`), e il [tap](https://github.com/albertoarena/homebrew-truss) segue ogni nuova release tramite `brew upgrade`. Questa release corregge anche `truss diff` tra MySQL e MariaDB. Prima della correzione segnalava come modificate colonne e chiavi esterne quando cambiava solo il modo in cui i due server le scrivono, circa 70 falsi cambiamenti su uno schema WordPress standard. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.1).

Il 28 ottobre 2026, Truss ha raggiunto la v1.15.2, correggendo due problemi di esportazione. Un nome di tabella o colonna che Mermaid rifiuta (una cifra iniziale, uno spazio, o un nome come `pk` o `style`) non svuota più l'intero diagramma, perché questi nomi vengono ora riscritti solo per Mermaid. L'esportazione DBML ora mette tra virgolette doppie i nomi con spazi o caratteri speciali, così il file si apre in dbdiagram.io qualunque siano i nomi. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.2).

Il 28 ottobre 2026, Truss ha raggiunto la v1.15.3, un aggiornamento di sicurezza. Il Mermaid incluso è ora la 11.16.1, che corregge GHSA-c4c3-pg64-4m4v, un prototype pollution di bassa gravità nelle API di configurazione di Mermaid. Truss passa a Mermaid solo la propria configurazione fissa, quindi in pratica la dashboard non era esposta. La copia che serviva era però quella segnalata dagli scanner di dipendenze. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.3).

Il 5 novembre 2026, Truss ha raggiunto la v1.15.4, correggendo il modo in cui vengono letti indici e valori predefiniti. L'esportazione DBML non fallisce più su una tabella con un indice su espressione come `lower(email)`. Un indice che mescola una colonna e un'espressione non viene più mostrato come semplice indice sulla colonna, perché Truss ora legge le parti della chiave direttamente da ogni database. Su MariaDB, una colonna nullable senza valore predefinito non mostra più un default NULL. Un file `truss:export --check` già committato cambia una volta se lo schema ha indici su espressione, quindi va rigenerato dopo l'aggiornamento. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.15.4).

L'11 novembre 2026, Truss ha raggiunto la v1.16.0, aggiungendo tre regole al doctor dello schema. `TRUSS-INT-004` segnala una foreign key dichiarata due volte sulla stessa tabella. `TRUSS-INT-008` riporta un errore quando una foreign key punta a colonne che non sono la chiave primaria né una chiave unique, cosa che MySQL, MariaDB e SQLite possono accettare. `TRUSS-TYP-009` segnala una colonna `uuid` o `ulid` salvata come varchar più largo dell'identificatore, solo nel preset `strict`. Le prime due sono attive di default nel preset `recommended`, quindi un `truss:doctor` in CI può riportare nuovi risultati, e `--fail-on=error` fa fallire la build su `TRUSS-INT-008`. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.16.0).

Il 6 dicembre 2026, Truss ha raggiunto la v1.16.1. Cmd-K (Ctrl-K su Windows e Linux) ora porta al selettore Focus da qualsiasi punto della dashboard. Truss non installa più `spatie/laravel-package-tools`, e la dashboard ora viene mostrata prima che la libreria Mermaid, circa 1 MB, sia stata caricata. Il testo attenuato del tema chiaro e le etichette delle relazioni raggiungono anche un contrasto di 4,9:1, rispetto a 4,24:1. Vedi le [note di rilascio](https://github.com/albertoarena/laravel-truss/releases/tag/v1.16.1).
