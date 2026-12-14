---
title: "Laravel in PHP, Go e Rust: sette differenze che uno sviluppatore PHP noterà"
date: "2026-12-14T07:30:00.000Z"
template: "post"
draft: false
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "Go"
description: "Laravel ora esiste in PHP, Go e Rust. Ho eseguito gli stessi piccoli controlli su Go e Rust. Ecco sette differenze, con che cosa significa ciascuna se devi scegliere."
socialImage: "/images/posts/laravel-in-php-go-and-rust-seven-differences/cover.jpg"
coverAlt: "Tre biciclette, una bianca, una blu scuro e una verde menta, distese su sabbia scura, viste dall'alto"
lang: it
translationOf: laravel-in-php-go-and-rust-seven-differences
series:
  slug: "laravel-beyond-php"
  order: 4
---

Laravel ora esiste in tre linguaggi. Nei primi tre articoli di questa serie ho scritto solo di Rust, e Go era una semplice nota di aggiornamento. La domanda ovvia è quale scegliere.

Non posso rispondere al posto tuo. Posso mostrare che cosa incontra uno sviluppatore PHP in ciascuno. Gli esempi Go e Rust vengono dalla documentazione ufficiale e dalle app starter. I risultati che descrivo, come gli errori e le risposte 500, vengono da prove in copie usa e getta degli starter, con un database di prova. Le versioni sono Laravel for Go (`go.laravel.com`) v0.3.0 e Laravel for Rust (`laravel-rust`) 0.3.0. Entrambe le documentazioni dicono che i progetti sono in beta e che le versioni prima della 1.0 possono includere breaking change. Controlla la versione attuale prima di fidarti di quello che leggi qui.

Il codice è accorciato per stare nella pagina. Dove l'ho modificato, lo segnala un commento. Il codice PHP viene da Laravel 13 e dallo starter kit Breeze.

Ho scelto sette differenze. Ho lasciato fuori i template, e guardo il container solo dove serve per la dependency injection.

| # | Argomento | Laravel PHP | Laravel Go | Laravel Rust |
| --- | --- | --- | --- | --- |
| 1 | Errori | Eccezioni | `err` restituito | `Result` e `?` |
| 2 | Una relazione non caricata | Lazy load, nessun avviso | Panic o lista vuota silenziosa | Panic con un messaggio chiaro |
| 3 | Migration | `up()` e `down()` | Solo in avanti | Solo in avanti |
| 4 | Validazione | Controllata a run time | Campi controllati a compile time | Campi e "chi può inviare" controllati a compile time |
| 5 | Deploy | Un runtime PHP | Un solo binario | Un solo binario, più una cartella delle view |
| 6 | Generatori | Molti comandi `make:` | Tre | Uno |
| 7 | Dependency injection | Container con autowiring | Una struct `Services` | Un container |

## 1. Gli errori

In PHP, un errore è un'eccezione. Questo è `store()` dello starter kit Breeze. Non ha né `try` né `catch`. Se qualcosa fallisce, l'eccezione risale e il framework la trasforma in una risposta.

```php
public function store(Request $request): RedirectResponse
{
    $request->validate([
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
        'password' => ['required', 'confirmed', Rules\Password::defaults()],
    ]);

    $user = User::create([
        'name' => $request->name,
        'email' => $request->email,
        'password' => Hash::make($request->password),
    ]);

    event(new Registered($user));

    Auth::login($user);

    // ...
}
```

In Go, un errore è un valore che una funzione restituisce. Questo è l'handler di registrazione della documentazione di Go. Ha quattro controlli `if err != nil`.

```go
func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SignUp]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: hashed}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("dashboard")
}
```

In Rust, una funzione restituisce un `laravel::Result`, e scrivi `?` dopo una chiamata per passare l'errore al chiamante. Questo è l'handler di registrazione della documentazione di Rust. Ha due `?`.

```rust
pub async fn sign_up(
    auth: Auth<User>,
    Valid(form): Valid<SignUp>,
) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}
```

La validazione non è uno dei due `?`. Gira prima dell'handler, in `Valid<SignUp>`, quindi un form non valido non arriva mai al tuo codice. Ogni chiamata che può fallire dentro l'handler ha un `?`.

Che cosa succede se ne dimentichi uno? In Go, ho tolto la gestione dell'errore dall'inserimento. Il codice ha passato `go build` e `go vet`. Nel mio handler di prova, un'email duplicata ha poi restituito 200 e `{"ok":true}`.

```go
// my edit: the error from model.Create is dropped
model.Create(r, &user)
```

In Rust, la stessa dimenticanza ha prodotto un warning `unused Result`. Il codice ha compilato lo stesso, e la richiesta ha restituito 200.

```rust
// my edit: the `?` after `.await` is removed
create!(User { /* ... */ }).await;
```

Quindi Rust avvisa e Go tace. Nessuno dei due ferma la build. Tratta il warning di Rust come un errore nella tua CI. In Go, né `go build` né `go vet` te lo diranno. golangci-lint sì: i suoi controlli predefiniti includono errcheck, e ha segnalato l'errore ignorato di `model.Create` nel mio handler di prova. Eseguilo nella tua CI, oppure cogli l'errore in code review.

## 2. Una relazione che non hai caricato

Prendi 25 post, ognuno con un autore. In PHP, elenchi i post e stampi l'autore di ciascuno:

```php
foreach (Post::all() as $post) {
    echo $post->user->name;
}
```

Laravel carica ogni autore in modo lazy. Funziona. Ha anche eseguito 26 query, e nulla mi ha avvisato. È quello che succede con le impostazioni predefinite di una nuova app, perché `preventLazyLoading` è disattivato. L'ho misurato su laravel/framework v13.45.0. La soluzione è una sola chiamata, `Post::with('user')->get()`, ma devi sapere che ti serve.

In Go e in Rust, una relazione è un campo del modello, e il framework non la carica mai alle tue spalle. In Go, il campo ha un tag `model`:

```go
type Post struct {
	ID     int64  `json:"id"`
	UserID int64  `json:"user_id"`
	Title  string `json:"title"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Comments []Comment `json:"comments,omitzero" model:"has_many"`
}
```

Carichi la relazione con `With("user")`:

```go
posts, err := model.Query[models.Post]().With("user").Latest("created_at").Get(r)
if err != nil {
	return web.Fail(err)
}

for _, post := range posts {
	fmt.Println(post.Title, "by", post.User.Name)
}
```

Senza `With("user")`, un `belongs_to` non caricato è `nil`, e `post.User.Name` manda in panic e restituisce un 500. Un `has_many` non caricato è una slice `nil`, quindi ottieni una lista vuota e nessun errore. Questo secondo caso è quello che mi preoccupa di più, perché la pagina sembra a posto e i dati mancano.

In Rust, il modello usa gli attributi, e carichi le relazioni con `with`:

```rust
#[belongs_to]
pub user: BelongsTo<User>,
#[has_many]
pub comments: HasMany<Comment>,

// in the handler
let post = Post::query()
    .with((Post::user, Post::comments))
    .find_or_fail(id)
    .await?;
```

Se te ne dimentichi, anche Rust va in panic e restituisce un 500, ma il messaggio indica la soluzione: "Post::user isn't loaded; add `.with(Post::user)` to the query". Se non vuoi un panic, `try_loaded()` restituisce `None`.

## 3. Le migration

Una migration PHP ha due metodi. `up()` modifica il database, e `down()` lo riporta indietro. È quello che rende possibile `php artisan migrate:rollback`.

Una migration Go è una sola funzione. Nell'app starter è `createUsersTable`, e chiama `schema.Create(...)` con la definizione di una tabella. Una migration Rust è anch'essa una sola funzione, `migrate(tx)`, e riceve una transazione. Nessuna delle due ha un equivalente di `down()`.

Entrambe hanno tre comandi per le migration: `migrate`, `migrate:fresh` e `migrate:status`. Ho eseguito `migrate:rollback` in entrambe, ed entrambe hanno risposto "unknown command". Quindi per tornare indietro da una migration sbagliata serve una nuova migration che la annulli, oppure, in sviluppo, un database nuovo.

## 4. La validazione

In PHP, chiami `$request->validate([...])` o scrivi una FormRequest. Le regole sono stringhe in un array. Se sbagli il nome di un campo, lo scopri quando esegui il codice.

In Go, scrivi una struct con un metodo `Rules()`. Le regole puntano ai campi della struct, non a delle stringhe:

```go
type StorePost struct {
	Title string `json:"title"`
	Body  string `json:"body"`
}

func (f *StorePost) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255), model.Unique[models.Post]()),
		rule.Field(&f.Body, rule.Required),
	)
}
```

Se scrivi `&f.Titel`, il campo non esiste e il codice non compila.

In Rust, metti gli attributi sulla struct, e il compilatore li controlla:

```rust
#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required, max_length(255), unique(Post::title))]
    title: String,
    #[validate(required)]
    body: String,
}
```

La riga `#[validate(anyone)]` è quella insolita. Ogni tipo che validi da una richiesta deve dire chi può inviarlo: `anyone`, `authenticated`, una policy indicata in `authorize(...)`, oppure una tua implementazione di `ValidatesRequest`. Senza una di queste, il codice non compila, e l'errore lo dice: "`StorePost` doesn't say who may submit it". Anche una colonna sbagliata in una regola, come `unique(Post::titel)`, fallisce. Quindi in Rust non puoi saltare la domanda sull'autorizzazione. La risposta più breve è `anyone`, ma devi scriverla.

Dal lato Go c'è un limite. I template Go non vengono controllati a compile time. Ho scritto `{{.Titel}}` in un template: la build è passata, poi la pagina ha dato un 500 al rendering. Ho provato solo i template Go.

## 5. Il deploy

Con PHP, il server ha bisogno di un runtime PHP. Cioè PHP-FPM dietro un web server, oppure Octane. Fai il deploy del codice, e il runtime lo esegue.

Con Go e Rust, compili un binario. I passaggi sono pochi. Per Go:

```bash
npm run build
go build -o app .

# for a Linux server, from another system
GOOS=linux GOARCH=amd64 go build -o app .
```

Per Rust:

```bash
cargo build --release
npm run build
```

Nell'app starter, il binario Go pesa 49 MB e il binario Rust in release pesa 47 MB. Un'applicazione reale sarà più grande. Quello che conta qui è che cosa c'è dentro. Il binario Go contiene le tue migration, i seeder e le view. Il binario Rust contiene le migration, ma non le view.

Questo cambia che cosa copi sul server. Con Go, metti accanto al binario:

- `public/`, che contiene la build di Vite
- `storage/`
- `bootstrap/ssr/`, solo se usi il rendering lato server

Con Rust, metti le stesse cartelle, più `resources/views/`. Ho eseguito il binario Rust senza quella cartella, e perfino `/` ha restituito un 500. Il server Rust ascolta su `127.0.0.1:8000` per impostazione predefinita, e imposti `SERVER_HOST=0.0.0.0` per ascoltare su tutte le interfacce. Avvialo dalla cartella dell'app, oppure imposta `APP_BASE_PATH`.

Non devi installare un runtime PHP sul server. Cambia il deploy in sé: compili su una macchina, poi copi il binario e qualche cartella su un'altra.

## 6. I generatori

In PHP, un nuovo modello, controller, request o job parte da un comando `make:`. `php artisan make:model Post -mfc` ti dà il modello, la migration, la factory e il controller in una riga.

Go ha tre generatori: `make:command`, `make:job` e `make:migration`. Rust ne ha uno: `make:migration`. Ho eseguito `laravel list` in entrambe le app starter per verificare. In Rust, `make:model` risponde "unknown command".

Quindi in Go e Rust scrivi il modello a mano, come una semplice struct. La migration, la factory, il tipo di validazione e le relazioni devono comunque corrispondere al modello, e nessun generatore le tiene allineate. Ho scritto del rischio di affidarsi a un agente per scrivere Rust nell'<a href="/posts/the-rust-i-thought-i-understood/it/" target="_blank" rel="noopener">articolo precedente</a>.

## 7. La dependency injection

Questa ti sembrerà familiare. In PHP, il container costruisce le tue classi e riempie gli argomenti del costruttore:

```php
class CheckoutController
{
    public function __construct(private Pricing $pricing) {}
}
```

Go non ha un container. Costruisci una sola struct `Services` quando l'app parte. Un handler la legge dalla richiesta:

```go
type Services struct {
	Billing *billing.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(env.String("STRIPE_KEY", "")),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
```

```go
func Store(r *web.Request) *web.Response {
	if err := services.From(r).Billing.Charge(r, 2000); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

Rust ha un container. Registri un servizio una volta, e un handler lo chiede tra i suoi argomenti:

```rust
// src/app.rs
Application::configure().with_services(|app| {
    app.singleton(async |app| {
        let key = &app.config().section::<StripeConfig>().key;

        Ok(Stripe::new(key))
    });
})
```

```rust
pub async fn show(stripe: Inject<Stripe>) -> laravel::Result<String> {
    // ...
}
```

La documentazione di Rust dice che una factory `singleton` viene eseguita la prima volta che qualcosa chiede il servizio, e che un servizio che nessuno chiede non viene mai costruito. È un'idea vicina a quella di PHP. La versione Go è codice semplice senza magia: vedi dove viene costruito ogni servizio, ma ogni servizio lo aggiungi tu alla struct.

## Che cosa resta uguale

Tutti e tre hanno le parti che uno sviluppatore PHP usa ogni giorno: le queue, gli eventi, lo scheduler, la cache e il file `.env`. Anche il ciclo quotidiano resta lo stesso. Con un linguaggio compilato, ti aspetteresti di fermare il server, compilare e riavviarlo dopo ogni modifica. Il comando `laravel dev` lo fa per te. Avvia insieme il server, un queue worker e Vite. Quando salvi un file `.go` o `.rs`, ricompila e riavvia il server e il worker, e aggiorna il browser. Quindi mantieni l'abitudine PHP di salvare un file e ricaricare la pagina. La documentazione di entrambi i progetti lo descrive, ma io non l'ho provato. I nomi e le idee restano. Nel <a href="/posts/what-laravel-rust-means-for-a-php-developer/it/" target="_blank" rel="noopener">primo articolo</a> mi chiedevo che cosa resta uguale, e per queste parti la risposta è: molto.

## Come sceglierei

- Se vuoi tutto l'ecosistema e nessun rischio beta, resta con PHP. Niente di quanto scritto qui dice il contrario.
- Se vuoi un solo binario con view e migration dentro, guarda Go. Controlla tu la gestione degli errori, perché il compilatore non lo farà.
- Se vuoi che il compilatore ti faccia più domande, guarda Rust. Ti costa più tempo all'inizio, e le <a href="/posts/five-questions-rust-asks-that-php-never-did/it/" target="_blank" rel="noopener">cinque domande</a> sono solo l'inizio.

Entrambe le versioni sono in beta, quindi le proverei prima su un side project. Esegui controlli come questi, e vedi quali differenze contano per il tuo lavoro.
