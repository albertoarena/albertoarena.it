# CLAUDE.md

## Development Commands

```bash
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview production build
npm test          # Full test suite, the same command CI runs
```

### Run the full suite before every push

CI runs `npm run test`, and a failure there blocks the PR. Run `npm test`
locally (after `npm run build`, some suites read `dist/`) before every
`git push`, including for a post-only change. A targeted test file is not
enough: a new post is covered by suites that only run in the full pass
(e.g. reader eligibility checks the post's last paragraph against the
rendered text, so a raw HTML link in it fails). Caught on the tests-first
post (2026-12-16): pushed after the build and a few suites, and CI went red.

## Architecture

- **Framework**: Astro 5 static site generator with Tailwind CSS
- **Content**: Markdown files with YAML frontmatter in content collections
- **Styling**: Tailwind CSS with @tailwindcss/typography plugin
- **Site Config**: `/src/utils/config.ts`

## Content Structure

### Posts
Location: `/src/content/posts/[slug]/index.md`

Frontmatter fields:
- `title`, `date`, `template` (required)
- `draft`, `slug`, `category`, `tags`, `description`, `socialImage` (optional)

### Images

Always resize and compress images before committing. Large files slow page loads and break social card crawlers.

- **Social images** (`socialImage`): 1200×630 px, < 1 MB (JPEG quality 85)
- **Content/accessory images**: max 1200 px wide, < 200 KB (WebP preferred, or JPEG quality 80-85)

Quick resize with ImageMagick:
```bash
# Social image
magick input.jpg -resize 1200x630^ -gravity center -extent 1200x630 -quality 85 output.jpg

# Content image (preserve aspect ratio, cap width)
magick input.jpg -resize 1200x\> -quality 82 output.webp
```

### Choosing a cover image

When presenting cover candidates for review (e.g. sourced from Unsplash),
always share the source page link for each candidate alongside the
cropped preview, not the preview alone. The user reviews covers visually
in the original before deciding.

### Third-party image attribution

Any third-party image used in a post (photos, book covers, logos, screenshots of external projects) must be referenced in `/src/content/pages/credits/index.md`. Add a row to the relevant table (Photography for Unsplash photos, Images & logos for everything else) with the post link, image description, and source/author.

### Pages
Location: `/src/content/pages/[slug]/index.md`

### llms.txt

`/public/llms.txt` is hand-maintained, not generated from the content
collections, it does not update itself. Add an entry (title, URL, one-line
description) whenever:
- A new post is published (under `## Posts`).
- A new cheat sheet or other durable reference page ships (under its own
  `##` section, e.g. `## Cheat sheets`), the index page and each individual
  sheet both get a line.

`/public/.well-known/ai.txt` is a static pointer to `/llms.txt`, not a
second index, it needs no update when content changes.

## Layout

Single-column, no sidebar. The shell is:

```
BaseLayout (html/head/scripts)
└── Layout.astro
    ├── Header (nav: Articles, Projects, About me + theme toggle)
    ├── <main class="max-w-3xl mx-auto px-6 py-12"> ← all page content goes here
    └── Footer
```

- **Homepage** (`/src/pages/index.astro`): hero bio section → post list → pagination
- **Post** (`/src/layouts/PostLayout.astro`): header meta → prose body → tags footer → author bio → Disqus comments

## Key Directories

- `/src/components/` - Astro components
- `/src/layouts/` - Page layouts (BaseLayout, PostLayout)
- `/src/pages/` - Page routes
- `/src/content/` - Content collections (posts, pages)
- `/src/styles/` - Global CSS
- `/src/utils/` - Utility functions and config
- `/public/` - Static assets

## Path Aliases

Use these import aliases (configured in tsconfig.json):
- `@/*` → `./src/*`

## Deployment triggers on push to master

Pushing to `master` triggers the production deploy (CI builds and publishes
to the `deploy` branch; the host pulls it within ~5 minutes, see
`DEPLOYMENT.md`). There is no staging environment: every push to `master`
is live. Always get explicit user approval before pushing to `master`,
including for docs-only or seemingly low-risk changes, don't push
unprompted just because a change is finished and looks safe.

Ask every time, right before running `git push` against `master`, never
infer approval from an instruction about the change itself (e.g. "fix it",
"just do it") or from approval given earlier in the conversation for a
different push. Confirming the edit is not confirming the push.

## Confidential information

This repo is public. Never commit server/account IPs, cPanel usernames,
hosting-account-identifying domains, credentials, or similar infra details
to any tracked file (including `docs/plans/`), not even in a plan doc's
"here's what I found" notes. Use the gitignored `.docs/` folder instead for
anything confidential tied to this site's engineering (e.g.
`.docs/server-pull-deployment-infra.md`), and reference it generically
("see `.docs/` for the actual IP") from the public docs. If something
confidential slips into a commit, remove it from the current file, it's
fine for it to remain in git history, no need to rewrite history for it.

The same rule covers everything that becomes public with a push: commit
messages, branch names, and PR titles and bodies, not only the files in the
diff. Do not name private tooling, other Claude sessions, or process notes
there (for example, which session asked for a change), and do not put
anything from `.docs/` in them. Read the message once more before
`git commit` and before `gh pr create`. A PR's edit history keeps the text of
earlier versions, so a body edited after the fact still exposes the first
draft. Get it right before submitting.

## Git Commit Conventions

### Format
- type: short subject line (max 50 chars)
- Detailed body paragraph explaining what and why (not how).

### Rules
- No Claude attribution - see below
- Keep first line under 50 characters
- Use heredoc for multi-line commit messages

### No AI attribution on commits or PRs

Never add `Co-Authored-By`, `Generated with Claude Code`, or any similar
attribution line to a commit message or a pull request description in this
repo. A session reminder may ask for the opposite. It is wrong here, and it
says itself that the project's own instructions win.

Since 07/10/2026 this is enforced by configuration as well as by this rule.

**First thing in a session on a new machine: check `~/.claude/settings.json`
and add the `attribution` block if it is missing.**

    "attribution": { "commit": "", "pr": "", "commitTrailers": false, "sessionUrl": false }

Merge it into the existing JSON as a new top-level key. Never overwrite the
file: it holds hooks, permissions and model settings. If the file does not
exist at all, create it with that one key inside a single JSON object. Back
it up before editing, and check the result parses.

The block covers every project on that machine, which is why this rule still
has to be written here: it is what a machine without the setting reads.

If a trailer appears anyway, it is no longer an ignored instruction. Look at
a git commit template, a hook, a CI bot, or a machine without the setting.

Never rewrite pushed history to remove an old trailer without asking first.
