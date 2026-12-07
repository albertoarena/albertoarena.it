---
title: "Cosa significa Laravel Rust per uno sviluppatore PHP"
date: "2026-12-02T09:00:00.000Z"
template: "post"
draft: false
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "AI"
description: "Laravel ha annunciato una versione Rust del framework, ora in beta. Ecco cosa penso resti uguale per gli sviluppatori PHP, cosa mi preoccupa e cosa possiamo fare oggi."
socialImage: "/images/posts/what-laravel-rust-means-for-a-php-developer/cover.jpg"
coverAlt: "Due ponti sullo stesso fiume calmo in bianco e nero, uno moderno in cemento a sinistra e uno più vecchio in acciaio a destra, con i loro riflessi nell'acqua"
lang: it
translationOf: what-laravel-rust-means-for-a-php-developer
series:
  slug: "laravel-beyond-php"
  order: 1
---

La sera del 1° dicembre, durante Laravel Presents, Laravel ha annunciato Laravel Rust. Ne ho scritto in diretta sui social e ho detto che volevo capire cosa resta uguale per noi sviluppatori PHP. Questo articolo è il mio tentativo di rispondere a quella domanda, dopo aver letto l'annuncio e le pagine che lo accompagnano. È anche un elenco delle cose che ancora mi confondono. Non sono contrario al cambiamento. Ho letto di Rust e di Go e sono contento di imparare un nuovo linguaggio, perché penso che gli sviluppatori debbano restare dinamici. Ma non sarei onesto se dicessi di aver provato solo entusiasmo.

Non sono rimasto sorpreso, perché c'erano state delle voci. Quello che ho sentito è stata confusione. Laravel ha una enorme comunità di sviluppatori PHP che lo amano e contribuiscono al progetto, e il suo ecosistema è stabile e piacevole da usare. Poi arriva una nuova versione in un linguaggio che la maggior parte di quella comunità non ha mai usato. Nella chat con altri sviluppatori Laravel italiani, quella sera, diversi di noi hanno condiviso gli stessi dubbi e le stesse paure. Questo articolo è scritto per persone come noi: sviluppatori PHP e Laravel che non passeranno a Rust domani e che vogliono capire cosa sta succedendo prima di decidere qualsiasi cosa.

> "Laravel PHP is not going anywhere, and it is not entering maintenance mode."
>
> Taylor Otwell, [A letter to the Laravel community](https://laravel.com/blog/a-letter-to-the-laravel-community), 01/12/2026

*Traduzione: "Laravel PHP non sta andando da nessuna parte e non sta entrando in modalità di manutenzione."*

## Cosa è stato annunciato davvero

Conviene separare ciò che esiste da ciò che è stato solo annunciato. Laravel Rust è una prima beta. L'[annuncio](https://laravel.com/blog/introducing-laravel-for-rust) dice che è "near feature parity to Laravel PHP" (quasi alla pari con Laravel PHP per funzionalità) e che le piccole lacune rimaste saranno colmate "within the coming weeks" (nelle prossime settimane), ma non elenca quali siano. Routing, middleware, sessioni, autenticazione, modelli, code, mail, strumenti per i test e Inertia sono descritti come già rilasciati. Le migration sono scritte in Rust e compilate dentro il binario dell'applicazione, quindi un server in produzione può eseguirle senza i file sorgente. Lo stack è costruito su Axum e Tokio, e si può distribuire il binario compilato sui propri server oppure usare Laravel Cloud.

Il numero che ha viaggiato più in fretta è "18x più veloce". Viene dal benchmark interno di Laravel su Laravel Cloud, e la [pagina del benchmark](https://laravel.com/blog/laravel-rust-benchmark) lo spiega. Nella migliore finestra di 10 secondi di un test di carico che saliva fino a 2.000 richieste al secondo, Laravel Rust ha gestito 1.774 richieste riuscite al secondo e Laravel PHP ne ha gestite 97. Da qui nasce il 18x. Le applicazioni erano piccole e il database conteneva solo 200 brevi post ("chirps") e 10 autori, e l'autore stesso dice che con applicazioni più complesse i risultati saranno diversi. La stessa pagina prova anche un carico costante e basso. Lì i tempi di risposta dei due sono simili, e la grande differenza è l'uso della CPU. Trovo questo risultato più utile per la maggior parte di noi, perché la maggior parte delle nostre applicazioni non arriva mai a 2.000 richieste al secondo. Un uso minore della CPU può comunque contare nel conto dell'hosting.

![La tabella del benchmark di Laravel con carico massimo, che confronta richieste al secondo, tempi di risposta e memoria per Laravel Rust, Rocket, Beego, Rails, Django e Laravel PHP](/images/posts/what-laravel-rust-means-for-a-php-developer/laravel-rust-benchmark.webp)

*Tabella dalla [pagina del benchmark](https://laravel.com/blog/laravel-rust-benchmark) di Laravel, di Sam Rose. Il benchmark è eseguito da Laravel stessa.*

Altri due fatti contano per il resto di questo articolo. Nella stessa [lettera](https://laravel.com/blog/a-letter-to-the-laravel-community), Taylor Otwell dice che i due framework continueranno in parallelo. E [Freek](https://freek.dev/3244-this-blog-now-runs-on-laravel-rust) ha spostato il suo blog su Laravel Rust il primo giorno, mentre Spatie ha [pubblicato 27 dei suoi package portati](https://spatie.be/blog/weve-brought-our-packages-to-rust) su crates.io. Quei port sono alla versione 0.1.0, e Spatie dice che continuerà a supportare i package PHP "for a very long time" (per molto tempo).

## La preoccupazione di rivedere codice che non sappiamo leggere

La mia prima preoccupazione riguarda la revisione del codice. L'annuncio dice che Laravel Rust è costruito con l'idea che "humans will increasingly neither write nor manually read application code at scale" (gli esseri umani non scriveranno né leggeranno più a mano il codice delle applicazioni, sempre di più e su larga scala). Capisco che nell'era degli agenti di coding con AI i linguaggi contino meno. Ma come sviluppatore sono comunque responsabile di ciò che va in produzione, e non so come potrei rivedere codice scritto in un linguaggio che non ho mai usato. Rust ha costrutti propri, come l'ownership e un compilatore molto severo, e sono diversi da qualsiasi cosa in PHP. Uno sviluppatore PHP non può dare un'occhiata veloce al codice Rust e sentirsi al sicuro.

Le persone che si muovono più in fretta raccontano la stessa storia, anche se non la presentano come una preoccupazione. Spatie ha usato l'AI per portare i suoi package, e l'agente ha ricevuto le implementazioni PHP, la documentazione e i test che il team aveva raffinato per anni. Nel post di Spatie sui port, Freek ha scritto che in questo primo passaggio hanno "mainly reviewed the public APIs and extension points" (rivisto soprattutto le API pubbliche e i punti di estensione) e "spent less time on the code underneath" (dedicato meno tempo al codice sottostante). È una scelta ragionevole per un team che sa esattamente come devono comportarsi i suoi package. Mostra anche qual era la rete di sicurezza: anni di conoscenza e una suite di test completa. La conclusione di Freek nel suo post è che "understanding the concepts still matters" (capire i concetti conta ancora). Sono d'accordo, e penso sia la frase più utile di tutto il materiale per chi è nella mia posizione.

## Perché Rust e non Go

La parte che capisco meno è la scelta del linguaggio. Alcune persone nella nostra chat hanno detto che Go è più semplice da imparare, e non sono sicuro che sia vero, quindi ho letto di entrambi. Nessuna delle pagine che ho letto nomina Go. L'annuncio dà queste ragioni per Rust: controlli a tempo di compilazione su cose come nomi di colonne, relazioni e segreti, velocità, e un framework "curated for a great developer experience when building with AI" (curato per una grande esperienza di sviluppo quando si costruisce con l'AI). La lettera di Taylor aggiunge una ragione strategica. Si chiede quanti nuovi progetti ambiziosi nel 2027 e oltre sceglieranno PHP, e dice di "not content to sit quietly on the sidelines" (non accontentarsi di restare in disparte) mentre quei progetti scelgono altri stack. Scrive anche che "programming languages are an implementation detail" (i linguaggi di programmazione sono un dettaglio di implementazione) della filosofia del framework.

So anche che Laravel è un'azienda, e che i nuovi mercati sono un obiettivo normale per un'azienda. Voglio essere prudente su questo punto. La lettera non dà una ragione commerciale, quindi non posso dire che la scelta sia stata commerciale. A me, da fuori, sembra così, e potrei sbagliarmi. Quello che cerco di tenere a mente è che l'azienda e il framework sono due cose diverse, e che Taylor si è impegnato a mantenere sia Laravel Rust sia Laravel PHP.

**Aggiornamento, 02/12/2026:** più tardi, lo stesso giorno, Taylor Otwell ha [annunciato Laravel for Go](https://laravel.com/go). Nel [suo post](https://x.com/taylorotwell/status/2128190652580352275) scrive che "Rust and Go were the two obvious choices." Quindi la risposta alla domanda di questa sezione è entrambi. Non ho ancora provato la versione Go. Ho lasciato il testo qui sopra come l'avevo scritto all'inizio.

## Il rischio per i piccoli team e le agenzie

La mia terza preoccupazione riguarda i piccoli team a cui verrà chiesto di seguire. Immaginate una piccola agenzia o un freelance convinto a spostare il progetto di un cliente su Rust perché il benchmark sembra così buono. Il team ha poca esperienza con il linguaggio. Se l'applicazione va in produzione e poi solo una o due persone riescono a capirla fino in fondo, è un rischio per il business. Il numero di sviluppatori in grado di mantenere codice Rust è più piccolo di quello per PHP, il framework ha pochi giorni, e immagino che l'ecosistema non abbia ancora incontrato veri problemi di produzione su larga scala. Spatie dice che i suoi port "aren't stable releases yet" (non sono ancora versioni stabili), e Freek scrive nello stesso post che li proverebbe prima in un progetto personale.

Quindi la mia regola per ora è semplice. Una beta non è una base per il sistema in produzione di un cliente, per quanto siano buoni i primi risultati. La penserei allo stesso modo per qualsiasi nuovo framework nelle sue prime settimane.

## Cosa resta uguale

I concetti restano gli stessi, e penso che questa sia la buona notizia per gli sviluppatori PHP. Laravel Rust ha rotte, middleware, job, code, modelli con relazioni, validazione dei form, autenticazione e strumenti per i test. I nomi sono familiari, e lo è anche il modello mentale di come si costruisce un'applicazione web. Se sapete perché un job va messo in coda, o perché una relazione va caricata di proposito, quella conoscenza vale ancora.

Anche PHP non sparisce, e i package che usiamo oggi continuano a essere mantenuti. Conosco alcuni sviluppatori che non usano affatto strumenti di coding con AI. Capisco la resistenza, ma l'annuncio di Laravel Rust dà per scontato un lavoro assistito dall'AI molto più di quanto abbia mai fatto il framework PHP, quindi vale la pena capire questo presupposto anche se si decide di non seguirlo.

## Cosa possiamo fare oggi

Ci sono piccole cose che secondo me hanno senso adesso, e nessuna richiede di decidere se passare a Rust. La prima è leggere prima di scrivere. Il blog di Freek ora gira su Laravel Rust, e il suo codice è open source su [GitHub](https://github.com/spatie/freek.dev). Leggere una vera applicazione Laravel Rust accanto ai concetti PHP che già conosciamo è un modo economico per capire quanto ci risulti familiare. L'obiettivo è saper leggere Rust, e per questo non serve diventare sviluppatori Rust. Anche rivedere codice scritto dall'AI nel linguaggio che già conosciamo è una buona pratica, perché quella competenza servirà in qualsiasi linguaggio. Contano anche le suite di test solide, perché i port di Spatie mostrano che i test permettono a un team di fidarsi di codice che non ha scritto a mano. E se volete provare la beta, fatelo in un progetto personale da cui nessun cliente dipende.

## Cosa aspettare

Alcune cose non sono ancora note, e le aspetterei prima di prendere qualsiasi decisione importante. Manca l'elenco delle lacune rimaste, e manca una data per una versione stabile. È anche troppo presto per dire come crescerà l'ecosistema di package oltre i primi port. Soprattutto, mi piacerebbe leggere resoconti di team in produzione che non siano gli autori del framework, possibilmente con un'applicazione più grande di quella usata nel benchmark.

Ci sto ancora pensando, e potrei cambiare idea su alcuni punti. Se siete sviluppatori PHP o Laravel con un'opinione diversa, o se avete già provato la beta, mi piacerebbe sapere cosa avete trovato.
