---
title: "The Rust I thought I understood"
date: "2026-12-10T09:00:00.000Z"
template: "post"
series:
  slug: "laravel-beyond-php"
  order: 3
draft: false
slug: "the-rust-i-thought-i-understood"
category: "Laravel"
tags:
  - "Laravel"
  - "PHP"
  - "Rust"
  - "AI"
description: "Moving to Laravel Rust or Go with an AI agent feels easy, because you can read the code. A small test showed me where reading ends and maintaining begins, and what to check before you trust it."
socialImage: "/images/posts/the-rust-i-thought-i-understood/cover.jpg"
coverAlt: "A close-up of the inside of a mechanical watch, with steel plates, ruby jewels and a gold gear"
---

Laravel Rust and Laravel Go now invite PHP developers into a new paradigm, and an agent makes the first steps feel easy. You ask for a feature, the code appears, it compiles, and you understand most of it. Jonathan Zittrain called this risk intellectual debt in 2019: knowledge that works, but that nobody can explain. In [Noema (3 December 2026)](https://www.noemamag.com/intellectual-debt-after-generative-ai/), James O'Sullivan applies the idea to generative AI. He defines intellectual debt as:

> "the understanding owed to those who rely on work no one answers to"

Unlike technical debt, it is good code that nobody can explain, including the person who shipped it. I read French but I do not speak it. I follow most sentences in a French text, and I fail on the first line of a letter. Rust is like that for me, and I wanted to see where the gap sits.

## The test

I gave myself a small task: a Rust command line tool that reads a `.env` file, prints the keys in alphabetical order, and flags duplicate keys and malformed lines. I used no AI, only the Rust documentation and examples from the web. My first attempt took 50 minutes, with a crate that loads a `.env` file but stops with an error on a bad line, so it could not flag the line at all. My second attempt took 20 minutes, with `std::fs::File` and a buffer, and I stopped after several type errors. Then I gave the same task to Claude and had a working tool in about 90 seconds. That tool was better than anything I had written.

A PHP developer is not expected to write Rust fast, so this result alone proves little. The useful part came after, when I tried to explain the agent's code.

## Where the illusion is

I took three lines from the agent's `main` function and explained each one in my own words. Two of them I got right. `ExitCode::from(2)` exits with status code 2, which in this tool means that the file could not be read. On `lines.iter().map(usize::to_string).collect()`, I said that it goes through the lines, turns each value into a string, and returns a collection. That is correct, but I missed two details. The values are line numbers, and `collect()` builds a `Vec<String>` only because the variable on the left says so. I did not expect a type on the left to change what a call does.

I got the third line wrong.

```rust
args.first().map(String::as_str).unwrap_or(".env")
```

I said that it takes the first argument, converts it to a string, and returns the value or an error. The first half is right. The second half is wrong: `unwrap_or(".env")` never fails. If the user gives no path, it uses `.env` as the default. In PHP I would have read `$args[0] ?? '.env'` correctly at once. It is the same idea. But the word `unwrap` made me expect a failure, because in Rust a plain `unwrap()` panics when a value is missing. I understood most of the code. The part I missed was the part that is Rust, and I could not see it because the rest of the line looked familiar.

Now imagine that a client asks me to make the tool fail with an error when no path is given. With my reading, I would think that it already does, and I would change nothing. The code would keep a default that nobody wanted. The agent's code is fine in this case. The debt is in my explanation, and it shows only when someone has to change the code, or when it breaks at night.

## Who answers for the code

I am a senior developer, not a student. I write code that goes to production, and clients pay me for it. I will learn some Rust and maybe more Go. Can I dive into a language I have never shipped, be productive in it, and sell my work in it, only because a platform like Laravel Rust or Go now exists? An agent makes the answer look like yes, because it writes the code that I cannot write yet. I also think that there are fewer chances to learn today, because the agent takes the practice that used to teach me. O'Sullivan describes the same cost: intellectual debt is also what we owe ourselves "when we forgo the practice needed to produce such work independently".

When I wrote about this on X, one developer replied: "I don't think code review will be around long for most Dev teams." Another said that when you do not understand something, "just ask the AI to explain to you bit by bit". If the same kind of tool writes and reviews the code, no person in the loop has to understand a single line. O'Sullivan calls the result unsecured intellectual debt, because nobody stands behind the output. My position as a human developer is that a client pays for a person who can be asked why. That person has to be able to answer without asking the agent.

## What to do about it

Studying Rust helps, but it is slow and it does not tell you which lines to doubt. These checks are faster, and they work in any language you are moving to:

- Before you prompt, write the expected behaviour in your own words: "no argument means `.env`", "a missing file means exit code 2". Then check the agent's tests against your list. Tests written by the agent only confirm what the agent did.
- Review first the lines where your old language misleads you: defaults, error paths, inferred types, and anything named `unwrap`, `expect`, `?` or `clone`. Explain each one in your own words, then check your explanation against the documentation, not against the agent's.
- Make one small change by hand, such as "error when no path is given". If you cannot, you have measured the debt.
- Do not let an agent be the only reviewer of code that an agent wrote. A person who can explain the lines has to sign off.
- Mark what you could not verify, in the pull request or in a comment. A module that nobody on the team can explain should not sit on a path that you may have to fix alone.

If you work with an agent in a language you cannot write, which line did you misread?
