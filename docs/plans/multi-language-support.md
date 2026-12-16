# Multi-language support (Spanish first) and the tests-first translations

## Goal

Publish `why-i-still-write-laravel-tests-first-when-ai-writes-the-code` in
Spanish (`es-ES`) at `/posts/<slug>/es/`. Italian is a separate piece of
content for the same post.

Translations are decided per article: any post may have zero, one or several
translations. Nothing assumes a post has all languages.

## Current state

Language support is hardcoded to `en | it`:

- `src/content/config.ts`: `lang: z.enum(['en', 'it'])`
- `src/utils/translations.ts`: `SupportedLang`, `getItalianPosts`, `findItalianTranslation`
- `src/pages/posts/[slug]/it.astro` (and `pages/[...slug]/it.astro`): one route file per language
- `PostLangSwitch.astro`, `Rail.astro`: fixed "EN · IT" pair
- `BaseLayout`, `Layout`, `PostLayout`, `Rail`: `hreflangEn` / `hreflangIt` props
- `PostLayout`: `lang === 'it' ? ... : ...` for each UI string, the ordinal and the date locale

Home, archive, RSS and series already filter to `lang === 'en'`, and
`reader-eligibility.test.ts` skips non-English posts. Both stay as they are.

## Steps (red, green, refactor; each step keeps the full suite green)

1. **Language registry.** `src/utils/languages.ts`: code, date locale, UI
   strings (on this page, view series, found a mistake, open a discussion,
   ordinal rule, "in the" series label). Unit test first.
2. **Generic translation lookup.** `findTranslation(slug, lang)` and
   `getTranslations(slug)`, replacing the Italian-only helpers. Tests first.
3. **Layout props.** Replace `hreflangEn` / `hreflangIt` with an
   `alternates` list. Tests: hreflang for each existing language,
   `x-default` stays English, `html lang` matches. Behaviour for EN/IT pages
   must not change (existing output is the regression check).
4. **Switcher.** `PostLangSwitch` and `Rail` render only the languages that
   exist for that post (EN, EN · IT, EN · IT · ES, EN · ES). Extend
   `tests/components/rail.test.ts`.
5. **Spanish route.** `lang` enum gains `es`; add `es.astro`. Failing test
   first: `/posts/<slug>/es/` builds with `lang="es"`, Spanish UI strings and
   correct hreflang. Same for pages if cheap, otherwise out of scope.
6. **Translate skill.** Make `translate-post` take a target language (it is
   Italian-only today).
7. **Content.** Translate the tests-first post into Spanish (`es.md`), then
   Italian (`it.md`, separate PR). Run the humanizer and sentence-clarity
   passes on each. Keep `***emphasis***`. No em dashes.
8. **Housekeeping.** `llms.txt` entries for translations if wanted, sitemap
   and `site-links` / `seo-indexing` coverage of `/es/` URLs, credits (no new
   images expected).
9. **Gate.** `npm run build` then `npm test`. PR, wait for explicit go-ahead
   for the merge.

## Order of PRs

1. Infrastructure plus Spanish route plus `es.md` and `it.md`, so the post
   exists in all three languages. (Originally planned as two PRs.)

## Open points

- Whether the `/pages/` routes (about, credits) get the generic treatment now.
  Default: no, posts only.
