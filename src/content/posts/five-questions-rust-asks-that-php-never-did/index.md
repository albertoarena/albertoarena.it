---
title: "Five questions Rust asks that PHP never did"
date: "2026-12-07T06:30:00.000Z"
template: "post"
series:
  slug: "laravel-beyond-php"
  order: 2
draft: false
slug: "five-questions-rust-asks-that-php-never-did"
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "AI"
description: "Moving from PHP to Rust is not only a change of syntax. Here are five questions the Rust compiler asks that PHP never did, with real Laravel Rust code and real compiler errors."
socialImage: "/images/posts/five-questions-rust-asks-that-php-never-did/cover.jpg"
coverAlt: "A rusty padlock hanging from the end of an old chain, against a soft blurred background"
---

After my [first article on Laravel Rust](/posts/what-laravel-rust-means-for-a-php-developer/), readers had questions and comments. Muhamed Mahmoud [asked on LinkedIn](https://www.linkedin.com/feed/update/urn:li:activity:7534879405450653696/?dashCommentUrn=urn%3Ali%3Afsd_comment%3A%287534881485288308736%2Curn%3Ali%3Aactivity%3A7534879405450653696%29) how close the routing is to the PHP version. I answered in one line and promised him a longer answer. Another reply was about keeping Laravel simple in Rust: Matheus Pratta [wrote on X](https://x.com/matt_pratta/status/2129065909893435854) that the answer to that concern "will end up being basically 'just use AI instead of coding it manually', which is kinda sad". This article is my attempt to answer both.

Routing is the easy one. In PHP you write `Route::get('/users/{id}', [UserController::class, 'show'])`. In Laravel Rust you write `route.get("/users/{id}", users::show)`. The lines look almost the same. The difference is in the handler. With `Params(id): Params<u64>` you say that the id is a number. The [routing documentation](https://laravel.com/rust/docs/routing) says that a request to `/users/taylor` then gets a 404 before your handler runs. Rust asks you to say things that PHP lets you leave unsaid.

I started with Laravel Rust this week, when it came out. A PHP developer can read the syntax after a day or two. The compiler was the surprise, because it keeps asking questions that PHP never asked. PHP answers them for you without telling you. Rust wants the answer in the code, and it does not compile until you give it. Here are the five, in short:

| The question | In PHP | In Rust |
| --- | --- | --- |
| Who owns this value? | Objects are handles, and the engine frees them when nobody uses them | One owner. Passing a value moves it, and `&` lends it |
| Who may change it? | Anyone who holds the object, unless you mark properties `readonly` | Many readers, or one writer, never both |
| Can it be missing? | `null` is allowed unless a type forbids it, and PHP checks only at runtime | A possible absence is an `Option`, and you must handle it |
| What can fail? | Any line can throw, and the signature says nothing the engine checks | A `Result` in the signature, and `?` passes the error up |
| Who else is looking? | Each request starts clean (in classic PHP-FPM) | One long-lived server, so services can be shared between requests |

For each question below I wrote a small piece of Laravel Rust that breaks, so the errors are real. I compiled everything on Laravel Rust 0.2.0, in a copy of the starter app.

## Who owns this value?

In PHP you can pass `$user` to ten functions and keep it in three places. The engine counts the references and frees the memory later. In Rust, a value has one owner, and passing it to a function by value moves it:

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

In PHP this is fine. In Rust the function `send_welcome` took the user, and it may have used it up. The fix is to change the function to take `&User` and to call it with `send_welcome(&user)`. The `&` means "look at it, do not take it". It is a good question for a code review: does this function need to own the value, or only to look at it?

## Who may change it?

In PHP, two parts of the code can hold the same object and both can change it. Rust allows many readers or one writer, but never both at the same time:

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

The reader expects the name to stay the same until the last line, and `rename` changes it in the middle. In PHP the reader would print the new name, and you would find the bug later. This is the borrow checker, the one from the memes. I see it as a strict colleague who reads your code first.

## Can it be missing?

PHP has `null`, and it is allowed unless a type forbids it. PHP checks this only at runtime. Rust has no null. A value that may be missing is an `Option`, and you cannot use it as if it were there. In Laravel Rust the query `User::find(1)` returns an `Option<User>`, so this fails:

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

This is the Eloquent difference between `find` and `findOrFail`, and Rust does not let you forget it. You use `find_or_fail`, or you `match` on the `Option` and write what happens when there is no user. The suggested `.unwrap()` means "crash if it is missing", so I treat it as a warning.

## What can fail?

In PHP any line can throw, and the function signature does not tell you. In Rust a function that can fail returns a `Result`, and the `?` operator passes the error to the caller. `find_or_fail` returns `Result<User>`, so a handler that uses `?` must return a `Result` too:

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

This is the least dramatic of the five errors. The idea behind it changes how you read code the most. In Rust, the return type is a map of what can go wrong, and you see it without opening the function. For a reviewer, that shows where the risk is before the first line of logic.

## Who else is looking?

[David Balbino asked me on Mastodon](https://phpc.social/@davidbalbino/117733396212825641) whether Laravel Rust handles per-request scoped services. Classic PHP starts clean on every request, he wrote, while a Rust server with Tokio stays alive and shares state between requests. I told him I had not tested it. Now I have.

Laravel Rust has two ways to register a service. A `singleton` is built once and shared by every request. A `bind` is built again each time something asks for it. I registered one of each and called a route three times. The singleton counter went from 1 to 2 to 3, so every request shared it. The `bind` service got a new id on every call, and two injections inside the same request got two different ids. So `bind` does not mean "one per request". I found no request-scoped service like `scoped` in Laravel PHP, either in the 0.2.0 [container documentation](https://laravel.com/rust/docs/container) or in the source.

The documentation gives another answer: a singleton holds only what every request shares, and the current user, for example, is passed to its methods as an argument. There is also a request context that a `bind` factory can read. I did not test the context with concurrent requests, so I cannot say more about it.

Shared state also needs locks, and the compiler helps here too. If a handler holds a standard `Mutex` lock across an `.await`, the code does not compile. After the `.await`, the request may continue on another thread, and a lock guard cannot travel between threads.

In classic PHP this bug cannot exist, because nothing is shared between requests. Octane changes that. It ["boots your application once, keeps it in memory"](https://laravel.com/php/docs/octane), and its documentation has a [section on memory leaks](https://laravel.com/php/docs/octane#managing-memory-leaks) caused by state that lives between requests. So if you run Octane, you already know this question.

## What this changes for the person reading the code

[jondot replied to me on X](https://x.com/jondot/status/2129090927469969887) that the whole premise is that you are using AI to write the code. He wrote that nobody will port complete codebases and then maintain them by hand, and that you do not just "write in Rust", because "it's a paradigm shift in your thinking about writing code". I agree that it is a paradigm shift. I think the five questions are a good part of that shift, and none of them is about syntax.

An AI can write the answers into the code, and it may write them well. But when the compiler says no, someone has to understand why. When the code compiles, someone has to decide if the answers are the right ones. I still have to read every line and approve it.

If you came to Rust from PHP, I would like to know which of the five surprised you most.
