---
title: "Laravel in PHP, Go and Rust: seven differences a PHP developer will notice"
date: "2026-12-14T07:30:00.000Z"
template: "post"
series:
  slug: "laravel-beyond-php"
  order: 4
draft: false
slug: "laravel-in-php-go-and-rust-seven-differences"
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "Go"
description: "Laravel now comes in PHP, Go and Rust. I ran the same small checks on Go and Rust. Here are seven differences, with what each one means if you have to choose."
socialImage: "/images/posts/laravel-in-php-go-and-rust-seven-differences/cover.jpg"
coverAlt: "Three bicycles in white, navy and mint lying on dark sand, seen from above"
---

Laravel now comes in three languages. In the first three articles of this series I wrote about Rust only, and Go was a single update note. The obvious question is which one to choose.

I cannot answer that for you. I can show what a PHP developer meets in each one. The Go and Rust examples come from the official docs and the starter apps. The results I describe, such as errors and 500 responses, come from runs in throwaway copies of the starters with a scratch database. The versions are Laravel for Go (`go.laravel.com`) v0.3.0 and Laravel for Rust (`laravel-rust`) 0.3.0. Both docs say the projects are in beta and that releases before 1.0 may include breaking changes. Check the current version before you rely on any line here.

The code is trimmed to fit. Where I changed it, a comment says so. The PHP code is from Laravel 13 and the Breeze starter kit.

I chose seven differences. I left out templates, and I look at the container only where it matters for dependency injection.

| # | Topic | Laravel PHP | Laravel Go | Laravel Rust |
| --- | --- | --- | --- | --- |
| 1 | Errors | Exceptions | Returned `err` | `Result` and `?` |
| 2 | A relation not loaded | Lazy loads, no warning | Panic or silent empty list | Panic with a clear message |
| 3 | Migrations | `up()` and `down()` | Forward only | Forward only |
| 4 | Validation | Checked at run time | Fields checked at compile time | Fields and "who may submit" checked at compile time |
| 5 | Deployment | A PHP runtime | One binary | One binary, plus a views folder |
| 6 | Generators | Many `make:` commands | Three | One |
| 7 | Dependency injection | Auto-wired container | A `Services` struct | A container |

## 1. Errors

In PHP, an error is an exception. This is `store()` from the Breeze starter kit. It has no `try` and no `catch`. If something fails, the exception goes up and the framework turns it into a response.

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

In Go, an error is a value that a function returns. This is the sign-up handler from the Go docs. It has four `if err != nil` checks.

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

In Rust, a function returns a `laravel::Result`, and you write `?` after a call to pass the error up. This is the sign-up handler from the Rust docs. It has two `?`.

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

The validation is not one of the two `?`. It runs before the handler, in `Valid<SignUp>`, so a failed form never reaches your code. Each call that can fail inside the handler has a `?`.

What happens when you forget one? In Go, I dropped the error from the insert. The code passed `go build` and `go vet`. In my test handler, a duplicate email then returned 200 and `{"ok":true}`.

```go
// my edit: the error from model.Create is dropped
model.Create(r, &user)
```

In Rust, the same mistake gave an `unused Result` warning. The code still built, and the request still returned 200.

```rust
// my edit: the `?` after `.await` is removed
create!(User { /* ... */ }).await;
```

So Rust warns and Go stays silent. Neither one stops the build. Treat the Rust warning as an error in your CI. In Go, neither `go build` nor `go vet` will tell you. golangci-lint will: its default checks include errcheck, and it flagged the dropped `model.Create` error in my test handler. Run it in your CI, or catch the mistake in code review.

## 2. A relation you did not load

Take 25 posts, each with an author. In PHP, you list the posts and print the author of each:

```php
foreach (Post::all() as $post) {
    echo $post->user->name;
}
```

Laravel loads each author lazily. It works. It also ran 26 queries, and nothing warned me. That figure is the default of a new app, because `preventLazyLoading` is off. I measured it on laravel/framework v13.45.0. The fix is one call, `Post::with('user')->get()`, but you have to know you need it.

In Go and Rust, a relation is a field of the model, and the framework never loads it behind your back. In Go, the field has a `model` tag:

```go
type Post struct {
	ID     int64  `json:"id"`
	UserID int64  `json:"user_id"`
	Title  string `json:"title"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Comments []Comment `json:"comments,omitzero" model:"has_many"`
}
```

You load the relation with `With("user")`:

```go
posts, err := model.Query[models.Post]().With("user").Latest("created_at").Get(r)
if err != nil {
	return web.Fail(err)
}

for _, post := range posts {
	fmt.Println(post.Title, "by", post.User.Name)
}
```

Without the `With("user")`, an unloaded `belongs_to` is `nil`, and `post.User.Name` is a panic and a 500. An unloaded `has_many` is a `nil` slice, so you get an empty list and no error. That second case is the one I would worry about, because the page looks fine and the data is missing.

In Rust, the model uses attributes, and you load the relations with `with`:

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

If you forget it, Rust also panics and returns a 500, but the message names the fix: "Post::user isn't loaded; add `.with(Post::user)` to the query". If you do not want a panic, `try_loaded()` returns `None`.

## 3. Migrations

A PHP migration has two methods. `up()` changes the database, and `down()` undoes it. That is what makes `php artisan migrate:rollback` possible.

A Go migration is one function. In the starter app it is `createUsersTable`, and it calls `schema.Create(...)` with a table definition. A Rust migration is also one function, `migrate(tx)`, and it receives a transaction. Neither has a counterpart to `down()`.

Both have three migration commands: `migrate`, `migrate:fresh` and `migrate:status`. I ran `migrate:rollback` in both, and both answered "unknown command". So the way back from a bad migration is a new migration that undoes it, or a fresh database in development.

## 4. Validation

In PHP, you call `$request->validate([...])` or write a FormRequest. The rules are strings in an array. If you misspell a field name, you find out when you run the code.

In Go, you write a struct with a `Rules()` method. The rules point at the struct fields, not at strings:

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

If you write `&f.Titel`, the field does not exist, and the code fails to compile.

In Rust, you put attributes on the struct, and the compiler checks them:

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

The line `#[validate(anyone)]` is the unusual one. Every type you validate from a request must say who may submit it: `anyone`, `authenticated`, a policy named in `authorize(...)`, or your own `ValidatesRequest` implementation. Without one of them, the code does not compile, and the error says so: "`StorePost` doesn't say who may submit it". A wrong column in a rule, such as `unique(Post::titel)`, fails too. So in Rust you cannot skip the authorization question. The shortest answer is `anyone`, but you have to write it.

There is one limit on the Go side. Go templates are not checked at compile time. I wrote `{{.Titel}}` in a template, and it built and then failed with a 500 when the page rendered. I tested Go templates only.

## 5. Deployment

With PHP, the server needs a PHP runtime. That means PHP-FPM behind a web server, or Octane. You deploy the code, and the runtime runs it.

With Go and Rust, you build a binary. The steps are short. For Go:

```bash
npm run build
go build -o app .

# for a Linux server, from another system
GOOS=linux GOARCH=amd64 go build -o app .
```

For Rust:

```bash
cargo build --release
npm run build
```

In the starter app, the Go binary is 49 MB, and the Rust release binary is 47 MB. A real application will be bigger. What matters here is what is inside. The Go binary holds your migrations, seeders and views. The Rust binary holds the migrations, but not the views.

That changes what you copy to the server. With Go, you put these next to the binary:

- `public/`, which holds the Vite build
- `storage/`
- `bootstrap/ssr/`, only if you use server-side rendering

With Rust, you put the same folders, plus `resources/views/`. I ran the Rust binary without that folder, and even `/` returned a 500. The Rust server listens on `127.0.0.1:8000` by default, and you set `SERVER_HOST=0.0.0.0` to listen on all interfaces. Start it from the app folder, or set `APP_BASE_PATH`.

You do not install a PHP runtime on the server. The deploy itself changes: you build on one machine, then ship a binary and a few folders to another.

## 6. Generators

In PHP, a new model, controller, request or job starts with a `make:` command. `php artisan make:model Post -mfc` gives you the model, the migration, the factory and the controller in one line.

Go has three generators: `make:command`, `make:job` and `make:migration`. Rust has one: `make:migration`. I ran `laravel list` in both starter apps to check. In Rust, `make:model` is an unknown command.

So in Go and Rust you write the model by hand, as a plain struct. The migration, the factory, the validation type and the relations must also match it, and no generator keeps them in line. I wrote about the risk of leaning on an agent to write Rust in <a href="/posts/the-rust-i-thought-i-understood/" target="_blank" rel="noopener">the previous article</a>.

## 7. Dependency injection

This one will feel familiar. In PHP, the container builds your classes and fills the constructor arguments:

```php
class CheckoutController
{
    public function __construct(private Pricing $pricing) {}
}
```

Go has no container. You build one `Services` struct when the app starts. A handler reads it from the request:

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

Rust has a container. You register a service once, and a handler asks for it in its arguments:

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

The Rust docs say that a `singleton` factory runs the first time something asks for the service, and that a service nothing asks for is never built. That is close to the PHP idea. The Go version is plain code with no magic: you can see where each service is built, but you add each one to the struct yourself.

## What stays the same

All three have the parts a PHP developer uses every day: queues, events, the scheduler, the cache and the `.env` file. The daily loop also carries over. With a compiled language, you may expect to stop the server, build and start it again after each change. The `laravel dev` command does this for you. It starts the server, a queue worker and Vite together. When you save a `.go` or `.rs` file, it rebuilds and restarts the server and the worker, and refreshes the browser. So you keep the PHP habit of saving a file and reloading the page. The docs of both projects describe this, but I did not run it. The names and ideas carry over. In the <a href="/posts/what-laravel-rust-means-for-a-php-developer/" target="_blank" rel="noopener">first article</a> I asked what stays the same, and for these parts the answer is: a lot.

## How I would choose

- If you want the whole ecosystem and no beta risk, stay with PHP. Nothing here says otherwise.
- If you want a single binary with views and migrations inside, look at Go. Check your error handling yourself, because the compiler will not do it.
- If you want the compiler to ask the most questions, look at Rust. It costs you more time at the start, and the <a href="/posts/five-questions-rust-asks-that-php-never-did/" target="_blank" rel="noopener">five questions</a> are only the beginning.

Both ports are in beta, so I would try them on a side project first. Run checks like these, and see which differences matter for your work.
