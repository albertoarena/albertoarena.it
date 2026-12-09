---
title: "Il Rust che pensavo di aver capito"
date: "2026-12-09T10:00:00.000Z"
template: "post"
draft: false
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "AI"
description: "Passare a Laravel Rust o Go con un agente AI sembra facile, perché il codice lo sai leggere. Un piccolo test mi ha mostrato dove finisce la lettura e dove inizia la manutenzione, e che cosa controllare prima di fidarti."
socialImage: "/images/posts/the-rust-i-thought-i-understood/cover.jpg"
coverAlt: "Un primo piano dell'interno di un orologio meccanico, con piastre d'acciaio, rubini e un ingranaggio dorato"
lang: it
translationOf: the-rust-i-thought-i-understood
series:
  slug: "laravel-beyond-php"
  order: 3
---

Laravel Rust e Laravel Go aprono agli sviluppatori PHP la porta di un nuovo paradigma, e un agente rende facili i primi passi. Chiedi una funzionalità, il codice compare, compila, e ne capisci la maggior parte. Nel 2019 Jonathan Zittrain ha chiamato questo rischio debito intellettuale (intellectual debt): conoscenza che funziona, ma che nessuno sa spiegare. Su [Noema (3 dicembre 2026)](https://www.noemamag.com/intellectual-debt-after-generative-ai/), James O'Sullivan applica l'idea all'AI generativa. Definisce il debito intellettuale così:

> "the understanding owed to those who rely on work no one answers to"

Cioè: la comprensione dovuta a chi si affida a un lavoro di cui nessuno risponde (traduzione mia). A differenza del debito tecnico, è codice buono che nessuno sa spiegare, compresa la persona che l'ha messo in produzione. Io leggo il francese ma non lo parlo. Seguo la maggior parte delle frasi di un testo francese, ma se devo scrivere una lettera mi blocco alla prima riga. Con Rust per me è lo stesso, e volevo capire dove passa il confine.

## Il test

Mi sono dato un piccolo compito: uno strumento a riga di comando in Rust che legge un file `.env`, stampa le chiavi in ordine alfabetico e segnala chiavi duplicate e righe malformate. Non ho usato AI, solo la documentazione di Rust e gli esempi trovati sul web. Il primo tentativo è durato 50 minuti, con un crate che carica un file `.env` ma si ferma con un errore davanti a una riga sbagliata, quindi non poteva segnalarla. Il secondo è durato 20 minuti, con `std::fs::File` e un buffer, e mi sono fermato dopo diversi errori di tipo. Poi ho dato lo stesso compito a Claude e in circa 90 secondi avevo uno strumento funzionante. Era migliore di tutto quello che avevo scritto io.

Nessuno si aspetta che uno sviluppatore PHP scriva Rust in fretta, quindi questo risultato da solo dimostra poco. La parte utile è venuta dopo, quando ho provato a spiegare il codice dell'agente.

## Dov'è l'illusione

Ho preso tre righe dalla funzione `main` dell'agente e ho spiegato ciascuna con parole mie. Due le ho azzeccate. `ExitCode::from(2)` termina con codice di uscita 2, che in questo strumento significa che non è stato possibile leggere il file. Su `lines.iter().map(usize::to_string).collect()` ho detto che scorre le righe, trasforma ogni valore in una stringa e restituisce una collezione. È corretto, ma mi sono sfuggiti due dettagli. I valori sono numeri di riga, e `collect()` costruisce un `Vec<String>` solo perché lo dice la variabile a sinistra. Non mi aspettavo che il tipo dichiarato a sinistra cambiasse il comportamento di una chiamata.

La terza riga l'ho sbagliata.

```rust
args.first().map(String::as_str).unwrap_or(".env")
```

Ho detto che prende il primo argomento, lo converte in stringa e restituisce il valore oppure un errore. La prima metà è giusta. La seconda è sbagliata: `unwrap_or(".env")` non fallisce mai. Se l'utente non passa un percorso, usa `.env` come valore predefinito. In PHP avrei capito al volo `$args[0] ?? '.env'`. È la stessa idea. Ma la parola `unwrap` mi ha fatto pensare a un errore, perché in Rust un semplice `unwrap()` va in panic quando manca un valore. Avevo capito la maggior parte del codice. La parte che mi è sfuggita era proprio quella tipica di Rust, e non l'ho vista perché il resto della riga mi sembrava familiare.

Ora immagina che un cliente mi chieda di far fallire lo strumento con un errore quando non viene passato nessun percorso. Con la mia lettura penserei che lo faccia già, e non cambierei niente. Il codice terrebbe un valore predefinito che nessuno voleva. Il codice dell'agente, in questo caso, è corretto. Il debito sta nella mia spiegazione, e si vede solo quando qualcuno deve modificare il codice, o quando si rompe di notte.

## Chi risponde del codice

Sono uno sviluppatore senior, non uno studente. Scrivo codice che va in produzione, e i clienti mi pagano per questo. Imparerò un po' di Rust e forse più Go. Posso tuffarmi in un linguaggio con cui non ho mai rilasciato niente in produzione, essere produttivo e vendere il mio lavoro, solo perché esiste una piattaforma come Laravel Rust o Go? Con un agente, la risposta sembra sì, perché scrive il codice che io non so ancora scrivere. Penso anche che oggi ci siano meno occasioni per imparare, perché l'agente fa al posto mio la pratica da cui prima imparavo. O'Sullivan descrive lo stesso costo: il debito intellettuale è anche ciò che dobbiamo a noi stessi "when we forgo the practice needed to produce such work independently" (quando rinunciamo alla pratica necessaria per produrre quel lavoro in modo autonomo, traduzione mia).

Quando ho scritto di questo su X, uno sviluppatore ha risposto: "I don't think code review will be around long for most Dev teams." (Non penso che la code review durerà a lungo nella maggior parte dei team, traduzione mia.) Un altro ha detto che quando non capisci qualcosa, "just ask the AI to explain to you bit by bit" (chiedi all'AI di spiegartelo un pezzo alla volta, traduzione mia). Se lo stesso tipo di strumento scrive e rivede il codice, nessuno, nel processo, deve capire nemmeno una riga. O'Sullivan chiama il risultato debito intellettuale non garantito (unsecured intellectual debt), perché nessuno si assume la responsabilità dell'output. Da sviluppatore, la penso così: un cliente paga una persona a cui si può chiedere il perché. Quella persona deve saper rispondere senza chiedere all'agente.

## Che cosa fare

Studiare Rust aiuta, ma è lento e non ti dice di quali righe dubitare. Questi controlli sono più rapidi, e funzionano in qualsiasi linguaggio verso cui stai migrando:

- Prima di scrivere il prompt, scrivi con parole tue il comportamento atteso: "nessun argomento significa `.env`", "se il file manca, il programma esce con codice 2". Poi confronta i test dell'agente con la tua lista. I test scritti dall'agente confermano solo ciò che ha fatto l'agente.
- Rivedi per prime le righe in cui il tuo vecchio linguaggio ti inganna: valori predefiniti, la gestione degli errori, tipi inferiti e tutto ciò che si chiama `unwrap`, `expect`, `?` o `clone`. Spiega ciascuna con parole tue, poi confronta la tua spiegazione con la documentazione, non con quella dell'agente.
- Fai a mano una piccola modifica, per esempio "errore quando non viene passato nessun percorso". Se non ci riesci, hai misurato il debito.
- Non lasciare che un agente sia l'unico revisore del codice scritto da un agente. Una persona che sa spiegare le righe deve dare l'approvazione.
- Segnala ciò che non hai potuto verificare, nella pull request o in un commento. Un modulo che nessuno nel team sa spiegare non dovrebbe stare in una parte del codice che potresti dover sistemare da solo.

Se lavori con un agente in un linguaggio che non sai scrivere, quale riga hai letto male?
