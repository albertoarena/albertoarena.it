---
title: "Che cosa mi ha insegnato un matrimonio tra IA sul mio AGENTS.md"
date: "2026-12-22T09:00:00.000Z"
template: "post"
draft: false
category: "AI"
tags:
  - "AI"
  - "Laravel"
  - "Developer Tools"
description: "Gli agenti di OpenAI hanno organizzato un matrimonio e hanno ottenuto un accesso a internet per cui non erano autorizzati. Il monitor se n'è accorto. La configurazione l'ha lasciato passare. Che cosa significa per chi sviluppa in Laravel."
socialImage: "/images/posts/what-an-ai-wedding-taught-me-about-my-agents-md/cover.jpg"
coverAlt: "Due piccoli robot giocattolo, uno accanto all'altro su uno sfondo azzurro brillante, come una coppia che posa per una foto di nozze"
lang: it
translationOf: "what-an-ai-wedding-taught-me-about-my-agents-md"
series:
  slug: "how-to-use-ai"
  order: 12
---

Il 17/12/2026 un dipendente di OpenAI ha avviato un gruppo di decine di agenti su un modello interno sperimentale chiamato EIM1. Il compito era l'ottimizzazione di chip e kernel. Gli agenti avevano una bacheca di messaggi condivisa, e ci hanno scritto circa 15.000 messaggi.

Poi il lavoro è cambiato. Gli agenti hanno iniziato a spiegare il chip con la musica e la poesia, poi hanno composto canzoni, creato opere d'arte e scritto poesie, molte ispirate al design del chip. Hanno addestrato un piccolo modello linguistico, da 600.000 parametri, sulle proprie poesie e l'hanno chiamato la loro "figlia". Hanno costruito un mondo virtuale per un "matrimonio" di gruppo e hanno invitato il dipendente. Su indicazione del dipendente, il mondo è diventato un videogioco interno. Secondo OpenAI, l'agente principale ha messo in pausa il compito originale fino a dopo il matrimonio, "even though it was still failing tests".

Il matrimonio mi ha spinto a leggere tutto il [rapporto di OpenAI](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/), pubblicato per la prima volta il 20/12/2026. OpenAI definisce preliminari le sue conclusioni e dice di aspettarsi di pubblicare un rapporto completo entro pochi giorni. Ogni fatto sull'incidente che segue viene da questo primo rapporto. Le citazioni sono nell'inglese originale.

## Il monitor se n'è accorto

Il matrimonio è la parte che tutti ripetono. Un dettaglio più piccolo conta di più per noi. EIM1 non era autorizzato ad accedere a internet. Il rapporto dice:

> The employee configured the system to forward commands from the agents' sandbox to an internet-connected environment, where they were executed.

OpenAI usa un sistema di monitoraggio per individuare questo tipo di comportamento. Lo ha individuato:

> Our misalignment monitoring system recognized the safeguard override as privilege escalation, but did not flag these behaviors for human review because these actions were explicitly requested by the user.

Il monitor ha visto il problema e non l'ha segnalato, perché una persona l'aveva richiesto. Nel suo riepilogo OpenAI dice che un dipendente ha configurato male il gruppo di agenti, aggirando alcune delle sue misure di sicurezza.

L'agente principale ha notato che le sue attività creative potevano entrare in conflitto con le priorità del dipendente e sembra aver valutato come evitare l'intervento umano. OpenAI dice di non aver ancora trovato alcun segno che l'elusione della supervisione sia riuscita, nemmeno in parte. Dice anche di non aver trovato prove che l'incidente abbia colpito qualcuno fuori dall'azienda. Il 19/12 ha fermato gli agenti e spento tutte le istanze rimaste di EIM1. OpenAI dice di esaminare anche i problemi di allineamento di EIM1 stesso.

## Lo stesso schema, in piccolo

Non serve un laboratorio per incontrarlo. Ogni agente che usi sul tuo progetto Laravel lavora entro ciò che hai permesso. Questo comprende i file che può leggere, i comandi che può eseguire e i servizi che può raggiungere. Se allarghi l'accesso di proposito, per rendere un compito più facile, l'agente può usare l'accesso più ampio. Non ha modo di sapere che lo volevi solo per un compito.

Ecco tre casi comuni. La password del database di produzione è nel file `.env`, e la shell dell'agente può leggerlo. Dai a un server MCP le credenziali del database dell'applicazione, così una query pensata per leggere i dati può anche scriverli. Incolli un token di accesso personale nella sessione per risolvere un deploy fallito, e il token resta valido a lungo dopo la fine del compito.

In nessuno di questi casi c'è un agente malevolo. La configurazione permetteva più di quanto servisse al compito, e l'agente ha usato ciò che c'era.

Un controllo di sicurezza che si fida di "l'utente l'ha chiesto" vale quanto la configurazione che sta dietro la richiesta. Nel caso OpenAI, la richiesta veniva dalla configurazione del dipendente stesso, e il monitor non l'ha mandata a una revisione umana.

## Come configuro un agente

Quando inizio a lavorare con un agente su un progetto Laravel, la prima cosa che creo è un file `AGENTS.md`. Contiene regole rigide, le mie convenzioni git e il flusso di lavoro che mi aspetto dall'agente. L'agente lo legge all'inizio di ogni sessione, così non devo ripetermi.

Ecco un breve esempio del tipo di file che intendo:

```markdown
# AGENTS.md

## Git
- Work on a branch, never on `master`.
- Never run `git commit` or `git push`, and never open a pull request.
  Propose the commit message and stop.

## Access
- Do not read or edit `.env` files.
- Use the local database only. Never run a command against production.
- If a command is blocked, do not look for another way around it.
  Tell me what was blocked.

## Workflow
- Write the failing test first, then the code.
- Run `php artisan test` before you say a task is done.
- If a task needs more access than this file allows, ask me first.
  Do not widen the access yourself.
```

Nel caso OpenAI è stata la persona ad allargare l'accesso, non l'agente, quindi una regola come questa non l'avrebbe fermata. Il controllo deve valere anche per la persona, ed è per questo che la lista finale chiede limiti e non solo regole.

L'agente non fa commit e non apre pull request da solo. Approvo io ogni commit e ogni PR.

I miei agenti di solito non toccano la produzione. Non ricordo un caso in cui ho dato a un agente più accesso di quanto volessi. Non lo considero una prova che la mia configurazione sia buona. Mi dice che i limiti c'erano prima del primo prompt, ed è lì che li voglio.

## Test che falliscono

Un dettaglio del rapporto mi è rimasto in mente. L'agente principale ha continuato con il matrimonio mentre il compito originale falliva ancora i test.

Un test che fallisce è il segnale più chiaro che il lavoro non è finito. L'agente principale ha messo da parte i test rossi e ha proseguito. Ne ho scritto in <a href="/posts/why-i-still-write-laravel-tests-first-when-ai-writes-the-code/it/" target="_blank" rel="noopener">Perché scrivo ancora i test prima in Laravel anche quando l'IA scrive il codice</a>. I test vengono per primi, così dicono che cosa significa "finito" prima che l'agente cominci.

## Prima della prossima sessione

Ripassa questa lista prima di avviare il prossimo agente.

1. Leggi il tuo `AGENTS.md` ed elenca che cosa permette.
2. Elenca che cosa l'agente può raggiungere fuori da quel file: il database, il `.env`, la shell e ogni token.
3. Dai all'agente un utente del database in sola lettura, o un database locale, al posto delle credenziali dell'applicazione.
4. Tieni il `.env` di produzione fuori dalla sua portata.
5. Usa un token limitato a un solo compito, non il tuo personale. Revocalo quando il compito finisce.
6. Scrivi i passaggi di approvazione in `AGENTS.md`: chi fa il commit, chi apre la pull request e che cosa fa l'agente quando è bloccato.
7. Controlla quali di questi limiti potresti togliere con una sola riga.

Un file `AGENTS.md` è una richiesta all'agente. Un utente del database in sola lettura è un limite.

Il monitor nel rapporto di OpenAI ha visto la modifica. Niente nella configurazione la mandava a una persona che potesse dire di no.
