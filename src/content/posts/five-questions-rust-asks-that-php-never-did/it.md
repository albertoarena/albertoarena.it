---
title: "Cinque domande che Rust ti fa e PHP non ti ha mai fatto"
date: "2026-12-07T06:30:00.000Z"
template: "post"
draft: false
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "AI"
description: "Passare da PHP a Rust non è solo un cambio di sintassi. Ecco cinque domande che il compilatore Rust ti fa e PHP non ti ha mai fatto, con codice Laravel Rust e messaggi di errore del compilatore reali."
socialImage: "/images/posts/five-questions-rust-asks-that-php-never-did/cover.jpg"
coverAlt: "Un lucchetto arrugginito appeso all'estremità di una vecchia catena, su uno sfondo sfocato"
lang: it
translationOf: five-questions-rust-asks-that-php-never-did
series:
  slug: "laravel-beyond-php"
  order: 2
---

Dopo il mio [primo articolo su Laravel Rust](/posts/what-laravel-rust-means-for-a-php-developer/it/), alcuni lettori mi hanno scritto domande e commenti. Muhamed Mahmoud [ha chiesto su LinkedIn](https://www.linkedin.com/feed/update/urn:li:activity:7534879405450653696/?dashCommentUrn=urn%3Ali%3Afsd_comment%3A%287534881485288308736%2Curn%3Ali%3Aactivity%3A7534879405450653696%29) quanto il routing sia simile a quello di PHP. Gli ho risposto in una riga e gli ho promesso una risposta più lunga. Un'altra risposta riguardava il modo di mantenere Laravel semplice in Rust: Matheus Pratta [ha scritto su X](https://x.com/matt_pratta/status/2129065909893435854) che la risposta a quel dubbio "will end up being basically 'just use AI instead of coding it manually', which is kinda sad" (finirà per essere più o meno "usa l'AI invece di scrivere il codice a mano", il che è un po' triste, traduzione mia). Questo articolo è il mio tentativo di rispondere a entrambi.

Il routing è la parte facile. In PHP si scrive `Route::get('/users/{id}', [UserController::class, 'show'])`. In Laravel Rust si scrive `route.get("/users/{id}", users::show)`. Le due righe sono quasi uguali. La differenza è nell'handler. Con `Params(id): Params<u64>` dici che l'id è un numero. La [documentazione del routing](https://laravel.com/rust/docs/routing) spiega che una richiesta a `/users/taylor` riceve allora un 404 prima che l'handler venga eseguito. Rust ti chiede di dire cose che PHP ti lascia sottintendere.

Ho iniziato con Laravel Rust questa settimana, quando è uscito. Uno sviluppatore PHP legge la sintassi dopo un giorno o due. La sorpresa è stata il compilatore, perché continua a fare domande che PHP non ha mai fatto. PHP risponde al posto tuo senza dirtelo. Rust vuole la risposta nel codice, e non compila finché non la dai. Ecco le cinque, in breve:

| La domanda | In PHP | In Rust |
| --- | --- | --- |
| Chi possiede questo valore? | Gli oggetti sono riferimenti, e il motore li libera quando nessuno li usa più | Un solo proprietario. Passare un valore lo sposta, e `&` lo presta |
| Chi può modificarlo? | Chiunque abbia l'oggetto, a meno che le proprietà siano `readonly` | Molti lettori, oppure un solo scrittore, mai entrambi |
| Può mancare? | `null` è permesso a meno che un tipo lo vieti, e PHP lo controlla solo a runtime | Un'assenza possibile è un `Option`, e devi gestirla |
| Cosa può fallire? | Qualsiasi riga può lanciare un'eccezione, e la firma non dice nulla che il motore controlli | Un `Result` nella firma, e `?` passa l'errore a chi chiama |
| Chi altro lo sta guardando? | Ogni richiesta parte pulita (nel PHP-FPM classico) | Un server di lunga durata, quindi i servizi possono essere condivisi tra le richieste |

Per ogni domanda qui sotto ho scritto un piccolo pezzo di codice Laravel Rust che non compila, quindi gli errori sono reali. Ho compilato tutto con Laravel Rust 0.2.0, in una copia dell'app starter.

## Chi possiede questo valore?

In PHP puoi passare `$user` a dieci funzioni e tenerlo in tre posti. Il motore conta i riferimenti e libera la memoria più tardi. In Rust un valore ha un solo proprietario, e passarlo a una funzione per valore lo sposta:

```rust
fn send_welcome(user: User) {
    println!("Welcome {}", user.name);
}

async fn handler() -> laravel::Result<()> {
    let user = User::find_or_fail(1).await?;
    send_welcome(user);
    println!("{}", user.email);
    Ok(())
}
```

```text
error[E0382]: borrow of moved value: `user`
  |
  |     send_welcome(user);
  |                  ---- value moved here
  |     println!("{}", user.email);
  |                    ^^^^^^^^^^ value borrowed here after move
```

In PHP questo va bene. In Rust la funzione `send_welcome` ha preso l'utente, e potrebbe averlo consumato. La soluzione è cambiare la funzione perché accetti `&User` e chiamarla con `send_welcome(&user)`. La `&` significa "guardalo, non prenderlo". È una buona domanda per una code review: questa funzione ha bisogno di possedere il valore, o solo di guardarlo?

## Chi può modificarlo?

In PHP due parti del codice possono tenere lo stesso oggetto ed entrambe possono modificarlo. Rust permette molti lettori oppure un solo scrittore, ma mai entrambi nello stesso momento:

```rust
let mut user = User::find_or_fail(1).await?;
let reader = &user;
rename(&mut user);
println!("{}", reader.name);
```

```text
error[E0502]: cannot borrow `user` as mutable because it is
also borrowed as immutable
  |     let reader = &user;
  |                  ----- immutable borrow occurs here
  |     rename(&mut user);
  |            ^^^^^^^^^ mutable borrow occurs here
  |     println!("{}", reader.name);
  |                    ----------- immutable borrow later used here
```

Il lettore si aspetta che il nome resti uguale fino all'ultima riga, e `rename` lo cambia a metà. In PHP il lettore stamperebbe il nuovo nome, e troveresti il bug più tardi. Questo è il borrow checker, quello dei meme. Io lo vedo come un collega severo che legge il tuo codice per primo.

## Può mancare?

PHP ha `null`, ed è permesso a meno che un tipo lo vieti. PHP lo controlla solo a runtime. Rust non ha null. Un valore che può mancare è un `Option`, e non puoi usarlo come se ci fosse. In Laravel Rust la query `User::find(1)` restituisce un `Option<User>`, quindi questo codice non compila:

```rust
let user = User::find(1).await?;
println!("{}", user.name);
```

```text
error[E0609]: no field `name` on type `Option<User>`
  |
  |     println!("{}", user.name);
  |                         ^^^^ unknown field
  |
help: one of the expressions' fields has a field of the same name
  |     println!("{}", user.unwrap().name);
```

È la differenza di Eloquent tra `find` e `findOrFail`, e Rust non ti lascia dimenticarla. Usi `find_or_fail`, oppure fai un `match` sull'`Option` e scrivi cosa succede quando l'utente non c'è. Il suggerimento `.unwrap()` significa "vai in crash se manca", quindi lo tratto come un avvertimento.

## Cosa può fallire?

In PHP qualsiasi riga può lanciare un'eccezione, e la firma della funzione non te lo dice. In Rust una funzione che può fallire restituisce un `Result`, e l'operatore `?` passa l'errore a chi la chiama. `find_or_fail` restituisce `Result<User>`, quindi un handler che usa `?` deve restituire a sua volta un `Result`:

```rust
async fn handler() -> String {
    let user = User::find_or_fail(1).await?;
    user.name
}
```

```text
error[E0277]: the `?` operator can only be used in an async function
that returns `Result` or `Option`
```

È il meno drammatico dei cinque errori. L'idea che c'è dietro cambia più di tutte il modo di leggere il codice. In Rust il tipo restituito è una mappa di cosa può andare storto, e lo vedi senza aprire la funzione. Per chi fa la review, questo mostra dov'è il rischio prima della prima riga di logica.

## Chi altro lo sta guardando?

[David Balbino mi ha chiesto su Mastodon](https://phpc.social/@davidbalbino/117733396212825641) se Laravel Rust gestisce servizi con scope per richiesta. Il PHP classico parte pulito a ogni richiesta, ha scritto, mentre un server Rust con Tokio resta attivo e condivide lo stato tra le richieste. Gli ho detto che non l'avevo provato. Ora l'ho fatto.

Laravel Rust ha due modi per registrare un servizio. Un `singleton` viene creato una volta e condiviso da tutte le richieste. Un `bind` viene creato di nuovo ogni volta che qualcosa lo richiede. Ne ho registrato uno per tipo e ho chiamato una route tre volte. Il contatore del singleton è andato da 1 a 2 a 3, quindi tutte le richieste lo condividevano. Il servizio `bind` ha avuto un nuovo id a ogni chiamata, e due iniezioni nella stessa richiesta hanno avuto due id diversi. Quindi `bind` non significa "uno per richiesta". Non ho trovato un servizio con scope per richiesta come `scoped` in Laravel PHP, né nella [documentazione del container](https://laravel.com/rust/docs/container) della 0.2.0 né nel codice sorgente.

La documentazione dà un'altra risposta: un singleton contiene solo ciò che tutte le richieste condividono, e l'utente corrente, per esempio, viene passato ai suoi metodi come argomento. C'è anche un contesto della richiesta che una factory `bind` può leggere. Non ho provato il contesto con richieste concorrenti, quindi non posso dire di più.

Lo stato condiviso richiede anche dei lock, e anche qui il compilatore aiuta. Se un handler tiene un lock `Mutex` standard attraverso un `.await`, il codice non compila. Dopo l'`.await` la richiesta può continuare su un altro thread, e il guard del lock non può passare da un thread all'altro.

Nel PHP classico questo bug non può esistere, perché tra le richieste non si condivide nulla. Octane cambia le cose. "Avvia l'applicazione una volta e la tiene in memoria" ([boots your application once, keeps it in memory](https://laravel.com/php/docs/octane), traduzione mia), e la sua documentazione ha una [sezione sui memory leak](https://laravel.com/php/docs/octane#managing-memory-leaks) causati da stato che vive tra le richieste. Quindi, se usi Octane, conosci già questa domanda.

## Cosa cambia per chi legge il codice

[jondot mi ha risposto su X](https://x.com/jondot/status/2129090927469969887) che l'intera premessa è che si usa l'AI per scrivere il codice. Ha scritto che nessuno porterà codebase complete e poi le manterrà a mano, e che non si "scrive semplicemente in Rust", perché "è un cambio di paradigma nel modo di pensare alla scrittura del codice" (traduzione mia). Sono d'accordo che sia un cambio di paradigma. Penso che le cinque domande siano una buona parte di quel cambiamento, e nessuna riguarda la sintassi.

Un'AI può scrivere le risposte nel codice, e può scriverle bene. Ma quando il compilatore dice di no, qualcuno deve capire perché. Quando il codice compila, qualcuno deve decidere se le risposte sono quelle giuste. Io devo ancora leggere ogni riga e approvarla.

Se sei arrivato a Rust da PHP, mi piacerebbe sapere quale delle cinque ti ha sorpreso di più.
