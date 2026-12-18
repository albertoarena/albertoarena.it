---
title: "Perché scrivo ancora i test prima in Laravel anche quando l'IA scrive il codice"
date: "2026-12-16T09:00:00.000Z"
template: "post"
draft: false
category: "AI"
tags:
  - "AI"
  - "Laravel"
  - "Testing"
  - "Developer Tools"
description: "Se l'IA scrive il codice, perché scrivere prima i test? Un aggiornamento di Laravel dalla versione 8 alla 13 con Claude mi ha mostrato che cosa sfugge alla revisione e che cosa individuano i test."
socialImage: "/images/posts/why-i-still-write-laravel-tests-first-when-ai-writes-the-code/cover.jpg"
coverAlt: "Due pannelli di codice su sfondo scuro. A sinistra, con l'etichetta tests how it works: una spy di Mockery che verifica che add() sia stato chiamato due volte; dopo il refactoring fallisce. A destra, con l'etichetta tests what it does: expect total of 1000 and 2000 to be 3000; dopo il refactoring passa."
lang: it
translationOf: "why-i-still-write-laravel-tests-first-when-ai-writes-the-code"
series:
  slug: "how-to-use-ai"
  order: 11
---

Di recente ho aggiornato una vecchia applicazione Laravel dalla versione 8 alla 13, una versione alla volta, mentre Claude scriveva la maggior parte del codice. Lungo la strada, alcuni test già presenti nel progetto sono diventati rossi. Erano stati scritti molto prima dell'aggiornamento, e fallivano perché il framework sottostante era cambiato. Più tardi, provando il front end sull'ultima versione, ho trovato altri bug e ho aggiunto nuovi test per quei casi. Senza la suite non avrei visto quei fallimenti. Se l'IA scrive il codice, perché scrivere ancora i test per primi?

## La revisione non vede il codice che si legge bene

Rivedo quasi tutti i commit di Claude. Eppure mi sfuggono ancora delle cose nel codice dell'IA. Il problema è che si legge bene. Il codice dell'IA sembra pulito. Un valore predefinito può cambiare tra una versione e l'altra, e il diff continua a sembrare normale, quindi niente in esso chiede un secondo sguardo.

Un test non bada a come il codice si legge. Esegue il codice e confronta il risultato con quello che hai deciso che dovesse essere. Per questo è l'unica parte della revisione che non si lascia ingannare da un buono stile. Un aggiornamento lo rende evidente, perché cambia molto codice in una volta e serve qualcosa che dica che cosa si è rotto. Con l'IA questo momento arriva più spesso, perché ogni ora cambia più codice di prima.

## Scrivi il test per primo e metti la regola per iscritto

Usavo il TDD molto prima di usare l'IA, e lo considero obbligatorio quando lavoro con un agente. L'agente non lo sa, se non glielo dici. Senza la regola, scrive il codice senza test, oppure scrive i test dopo il codice, che è peggio.

Un test scritto dopo il codice descrive quello che il codice fa già, quindi il giorno in cui lo scrivi non può dimostrare che il codice è sbagliato. L'ordine conta: il test esiste per primo, e lo vedi fallire per il motivo giusto prima che compaia qualsiasi codice di produzione.

Per questo la regola va in `CLAUDE.md` o in `AGENTS.md`, dove l'agente la legge all'inizio di ogni sessione. Questa è la regola TDD di [Truss](https://github.com/albertoarena/laravel-truss), il mio pacchetto open source per Laravel che genera un diagramma ER (ERD), leggermente accorciata:

```markdown
- **TDD is mandatory, and it is an ordering rule, not just a coverage rule.**
  For every change (feature, fix, refactor), in this order: (1) write the
  test, (2) run it and watch it fail for the right reason (red), (3) write
  the implementation to make it pass (green). Writing production code before
  its test is a violation *even if* a passing test is added right afterwards:
  the test must exist and fail first. Never commit implementation without a
  corresponding test.
```

## Non lasciare mai che l'agente riscriva il test

Una seconda regola riguarda i test stessi. Quando un test fallisce, la strada più rapida verso il verde è cambiare il test, e un agente può farlo se la regola non glielo vieta.

Io non lo permetto. Se un test fallisce dopo un refactoring, voglio parlarne prima. Un test che fallisce significa una di due cose: il refactoring è andato oltre quello che avevamo concordato, oppure il test controllava la cosa sbagliata. Solo una persona che conosce i criteri di accettazione può dire quale delle due.

L'eccezione è una modifica banale che lascia il controllo invariato. Cambiare `$this->assertTrue($count === 1)` in `$this->assertSame(1, $count)` passa e fallisce negli stessi casi, e quando fallisce dà un messaggio più chiaro. L'agente può fare questa modifica senza chiedermelo.

```markdown
- **Never change an existing test to make it pass.** If an existing test
  fails after a change, stop and report which one and why. Do not edit,
  loosen, skip or delete it. I decide whether the code or the test is wrong. A trivial edit
  that leaves the check unchanged, such as a more precise assertion for the
  same condition, is allowed without asking.
```

## Testa quello che il codice fa, non come lo fa

L'argomento più comune contro i test unitari è che si rompono a ogni refactoring. È vero per alcuni test, e quei test controllano come funziona il codice invece di quello che fa.

Ecco lo stesso comportamento testato nei due modi, in Pest. La classe somma le righe di un ordine, e la prima versione chiede a una classe di supporto di fare ogni somma.

```php
class TotalCalculator
{
    public function add(int $a, int $b): int
    {
        return $a + $b;
    }
}

class Checkout
{
    public function __construct(private TotalCalculator $totals) {}

    public function total(array $lines): int
    {
        $sum = 0;
        foreach ($lines as $line) {
            $sum = $this->totals->add($sum, $line);
        }

        return $sum;
    }
}

// Come: controlla i passi che il codice compie.
it('calls add for each line', function () {
    $totals = Mockery::spy(TotalCalculator::class);

    (new Checkout($totals))->total([1000, 2000]);

    $totals->shouldHaveReceived('add')->twice();
});

// Che cosa: controlla il risultato.
it('returns the sum of the lines', function () {
    $checkout = new Checkout(new TotalCalculator);

    expect($checkout->total([1000, 2000]))->toBe(3000);
});
```

Ora rifattorizza `total()` in `return array_sum($lines);`. Il risultato è lo stesso, ma il primo test fallisce, perché `add` non viene mai chiamato. Il secondo test continua a passare, ed è quello che ti dice che il refactoring è sicuro. Ho eseguito entrambe le versioni per verificarlo. Per questo conta anche la seconda regola: un agente che modifica i test liberamente può allentarli finché passano, qualunque cosa faccia il codice.

## Se è difficile da testare, è un segnale sul design

Sebastian Bergmann, il creatore di PHPUnit, dà la stessa lezione dal lato del design nel suo articolo [What actually makes code testable?](https://phpunit.expert/articles/what-actually-makes-code-testable.html) (in inglese):

> If code is difficult to test, it is probably not well designed.

In italiano: se il codice è difficile da testare, probabilmente non è ben progettato (traduzione mia).

Il suo punto è che la testabilità è un obiettivo di design fin dall'inizio, e non qualcosa che si aggiunge dopo. Io la leggo come un motivo in più per scrivere i test per primi quando un agente scrive il codice. Un test scritto per primo costringe l'agente a produrre codice che si può testare. Il codice scritto per primo e testato dopo può essere difficile da testare.

Se hai smesso di scrivere test perché ci pensa l'IA, devi comunque controllare quello che ha scritto. In <a href="/posts/passing-tests-do-not-make-an-ai-built-app-safe/" target="_blank" rel="noopener">un articolo precedente</a> (in inglese) ho scritto di app costruite con l'IA che davano dati privati a persone che non avevano mai fatto il login, e del perché dei test che fanno le richieste solo come proprietario non se ne sarebbero accorti.

Una suite che controlla quello che il codice fa, e che l'agente non può riscrivere, risponde a più di queste domande. Metti la regola nel tuo `CLAUDE.md` oggi. Poi, dopo il prossimo grande cambiamento, esegui i test di un vecchio progetto e guarda quali diventano rossi.
