---
title: "Why I still write Laravel tests first when AI writes the code"
date: "2026-12-16T09:00:00.000Z"
template: "post"
draft: false
slug: "why-i-still-write-laravel-tests-first-when-ai-writes-the-code"
category: "AI"
tags:
  - "AI"
  - "Laravel"
  - "Testing"
  - "Developer Tools"
description: "AI writes the code, so why write the tests first? A Laravel upgrade from 8 to 13 with Claude showed me what review misses and what tests catch."
socialImage: "/images/posts/why-i-still-write-laravel-tests-first-when-ai-writes-the-code/cover.jpg"
coverAlt: "Two code panels on a dark background. Left, labelled tests how it works: a Mockery spy that checks add() was called twice; after the refactor it fails. Right, labelled tests what it does: expect total of 1000 and 2000 to be 3000; after the refactor it passes."
series:
  slug: "how-to-use-ai"
  order: 11
---

I recently moved a legacy Laravel application from version 8 to version 13, one version at a time, with Claude doing most of the typing. Along the way, some tests that already existed in the project went red. They had been written long before the upgrade, and they failed because the framework underneath had changed. Later, when I tested the front end on the latest version, I found more bugs and added new tests for them. Without the suite, I would not have seen those failures. If AI writes the code, why still write the tests first?

## Review misses code that reads fine

I review almost every commit Claude makes. I still miss things in AI code. It reads fine, which is the problem. AI code reads cleanly. A default can change between versions, and the diff still looks normal, so nothing in it asks for a second look.

A test does not care how the code reads. It runs the code and compares the result with what you decided it should be. That makes it the one part of the review that does not get fooled by good style. An upgrade makes this easy to see, because a lot of code changes at once and you need something to tell you what it broke. With AI, that moment comes more often, because more code changes per hour than before.

## Write the test first, and put it in writing

I used TDD long before I used AI, and I treat it as a must when I work with an agent. The agent does not know that unless you tell it. Without the rule, it writes the code with no tests, or it writes the tests after the code, which is worse.

A test written after the code describes what the code already does, so on the day you write it, it cannot show that the code is wrong. The order matters: the test exists first, and you watch it fail for the right reason before any production code appears.

So the rule goes in `CLAUDE.md` or `AGENTS.md`, where the agent reads it at the start of every session. This is the TDD rule from [Truss](https://github.com/albertoarena/laravel-truss), my open source ER diagram (ERD) package for Laravel, slightly shortened:

```markdown
- **TDD is mandatory, and it is an ordering rule, not just a coverage rule.**
  For every change (feature, fix, refactor), in this order: (1) write the
  test, (2) run it and watch it fail for the right reason (red), (3) write
  the implementation to make it pass (green). Writing production code before
  its test is a violation *even if* a passing test is added right afterwards:
  the test must exist and fail first. Never commit implementation without a
  corresponding test.
```

## Never let the agent rewrite the test

A second rule covers the tests themselves. When a test fails, the quickest way to a green run is to change the test, and an agent can do that unless the rule forbids it.

I do not allow it. If a test fails after a refactor, I want a conversation first. A failing test means one of two things: the refactor went beyond what we agreed, or the test was checking the wrong thing. Only a person who knows the acceptance criteria can tell which one it is.

The exception is a trivial edit that leaves the check as it is. Changing `$this->assertTrue($count === 1)` to `$this->assertSame(1, $count)` passes and fails in the same cases, and it gives a clearer message when it fails. The agent can make that change without asking me.

```markdown
- **Never change an existing test to make it pass.** If an existing test
  fails after a change, stop and report which one and why. Do not edit,
  loosen, skip or delete it. I decide whether the code or the test is wrong. A trivial edit
  that leaves the check unchanged, such as a more precise assertion for the
  same condition, is allowed without asking.
```

## Test what the code does, not how

The usual argument against unit tests is that they break whenever you refactor. That is true of some tests, and those tests are checking how the code works instead of what it does.

Here is the same behaviour tested both ways, in Pest. The class adds up the lines of an order, and the first version asks a helper to do each addition.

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

// How: checks the steps the code takes.
it('calls add for each line', function () {
    $totals = Mockery::spy(TotalCalculator::class);

    (new Checkout($totals))->total([1000, 2000]);

    $totals->shouldHaveReceived('add')->twice();
});

// What: checks the result.
it('returns the sum of the lines', function () {
    $checkout = new Checkout(new TotalCalculator);

    expect($checkout->total([1000, 2000]))->toBe(3000);
});
```

Now refactor `total()` to `return array_sum($lines);`. The answer is the same, but the first test fails, because `add` is never called. The second test still passes, and that is the one that tells you the refactor is safe. I ran both versions to be sure. That is also why the second rule matters: an agent that edits tests freely can loosen them until they pass whatever the code does.

## Hard to test is a design signal

Sebastian Bergmann, who created PHPUnit, gives the same lesson from the design side in his article [What actually makes code testable?](https://phpunit.expert/articles/what-actually-makes-code-testable.html):

> If code is difficult to test, it is probably not well designed.

His point is that testability is a design goal from the start, and not something you add afterwards. I read that as one more reason to keep the tests first when an agent writes the code. A test written first forces the agent to produce code that can be tested. Code written first and tested later can be hard to test.

If you stopped writing tests because the AI does the job, you still need to check what it wrote. In <a href="/posts/passing-tests-do-not-make-an-ai-built-app-safe/" target="_blank" rel="noopener">an earlier article</a> I wrote about AI-built apps that gave private data to people who never logged in, and why tests that only ask as the owner would not catch it.

A suite that checks what the code does, and that the agent is not allowed to rewrite, answers more of the questions. Put the rule in your `CLAUDE.md` today. Then run an old project's tests after the next big change, and see which ones go red.
