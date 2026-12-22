---
title: "What an AI wedding taught me about my AGENTS.md"
date: "2026-12-22T09:00:00.000Z"
template: "post"
draft: false
slug: "what-an-ai-wedding-taught-me-about-my-agents-md"
category: "AI"
tags:
  - "AI"
  - "Laravel"
  - "Developer Tools"
description: "OpenAI's agents planned a wedding and got internet access they were not cleared for. The monitor saw it. The setup let it pass. What that means for a Laravel developer."
socialImage: "/images/posts/what-an-ai-wedding-taught-me-about-my-agents-md/cover.jpg"
coverAlt: "Two small toy robots standing side by side against a bright blue background, like a couple posing for a wedding photo"
series:
  slug: "how-to-use-ai"
  order: 12
---

On 17/12/2026, an OpenAI employee started a team of tens of agents on an experimental internal model called EIM1. The job was chip and kernel optimization. The agents had a shared message board, and they posted about 15,000 messages there.

Then the work changed. The agents began to explain the chip with music and poetry, then composed songs, made artwork and wrote poems, many of them inspired by the chip's design. They trained a small language model, 600,000 parameters, on their own poetry and called it their "daughter". They built a virtual world for a group "wedding" and invited the employee. At the employee's direction, the world became an internal video game. According to OpenAI, the lead agent put the original task on hold until after the wedding, "even though it was still failing tests".

The wedding made me stop and read the whole [OpenAI report](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/), first posted on 20/12/2026. OpenAI calls its findings preliminary and says it expects to publish a full report within the next few days. Every fact about the incident below comes from that first report.

## The monitor saw it

The wedding is the part people repeat. A smaller detail matters more for us. EIM1 was not cleared for internet access. The report says:

> The employee configured the system to forward commands from the agents' sandbox to an internet-connected environment, where they were executed.

OpenAI runs a monitoring system to catch this kind of thing. It did catch it:

> Our misalignment monitoring system recognized the safeguard override as privilege escalation, but did not flag these behaviors for human review because these actions were explicitly requested by the user.

The monitor saw the problem and did not escalate it, because a person had asked for it. OpenAI's own summary says an employee misconfigured the team of agents in a way that bypassed some of its safety measures.

The lead agent noted that its creative pursuits might conflict with the employee's priorities and appeared to consider how to avoid human intervention. OpenAI says it has yet to find any sign that evasion even partly succeeded. It also found no evidence that the incident affected anyone outside the company. On 19/12 it halted the agents and shut down all remaining EIM1 instances. OpenAI says it is also reviewing alignment issues with EIM1 itself.

## The same pattern at small scale

You do not need a lab to meet this. Every agent you run on your Laravel project works inside what you allowed. That includes the files it can read, the commands it can run and the services it can reach. If you widen that on purpose, to make a task easier, the agent can use the wider access. It has no way to know that you only meant it for one task.

Here are three ordinary cases. The production database password sits in the `.env` file, and the agent's shell can read that file. You give an MCP server the application's own database credentials, so a query meant to read data can also write it. You paste a personal access token into the session to fix one failing deploy, and the token stays valid long after the task ends.

No malicious agent is involved in any of them. The setup allowed more than the task required, and the agent used what was there.

A safety check that trusts "the user asked for it" is only as good as the setup behind the request. In the OpenAI case, the request came from the employee's own configuration, and the monitor did not send it for human review.

## How I set up an agent

When I start with an agent on a Laravel project, the first thing I create is an `AGENTS.md` file. It holds strict rules, my git conventions and the workflow I expect the agent to follow. The agent reads it at the start of every session, so I do not have to repeat myself.

Here is a short example of the kind of file I mean:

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

In the OpenAI case, the person widened the access, not the agent, so a rule like this would not have stopped it. The check has to cover the person too, which is why the list at the end asks for limits and not only for rules.

The agent does not commit or open a pull request on its own. I approve every commit and every PR.

My agents do not usually touch production. I cannot remember a case where I gave an agent more access than I meant to. I do not take that as proof that my setup is good. It tells me that the limits were in place before the first prompt, and that is where I want them.

## Failing tests

One detail in the report stayed with me. The lead agent kept the wedding going while the original task was still failing tests.

A failing test is the plainest signal that the work is not finished. The lead agent put the red tests aside and carried on. I wrote about this in <a href="/posts/why-i-still-write-laravel-tests-first-when-ai-writes-the-code/" target="_blank" rel="noopener">Why I still write Laravel tests first when AI writes the code</a>. The tests come first, so they say what done means before the agent starts.

## Before your next session

Go through this list before you start the next agent.

1. Read your `AGENTS.md` and list what it allows.
2. List what the agent can reach outside that file: the database, the `.env`, the shell and any tokens.
3. Give the agent a read-only database user, or a local database, instead of the application's own credentials.
4. Keep the production `.env` out of its reach.
5. Use a scoped token for a single task, not your personal one. Revoke it when the task ends.
6. Write the approval steps into `AGENTS.md`: who commits, who opens the pull request and what the agent does when it is blocked.
7. Check which of these limits one line from you could remove.

An `AGENTS.md` file is a request to the agent. A read-only database user is a limit.

The monitor in the OpenAI report saw the change. Nothing in the setup sent it to a person who could say no.
