Translate a blog post to another language (Italian or Spanish).

Arguments: `$ARGUMENTS` is `<slug> [lang]`. `lang` is `it` or `es`, and defaults
to `it` when omitted. Stop and ask if `lang` is anything else, or if it is not
registered in `src/utils/languages.ts`.

Translations are decided article by article: a post may have any subset of
languages. Translate only the language asked for.

## Steps

1. Find the English source file at `src/content/posts/<slug>/index.md` and read it.

2. Translate the entire Markdown body to the target language. Keep:
   - Code blocks, inline code, filenames, package names, and URLs **unchanged**
   - Markdown formatting (headings, bold, links, lists) **unchanged**
   - `***bold italic***` emphasis exactly where it is: it is deliberate
   - Technical terms in their original English form when there is no natural equivalent
   - All frontmatter field names **unchanged**

   Language notes:
   - `it`: natural Italian blog prose.
   - `es`: simple Spain Spanish (es-ES), short sentences, no regional slang.
     Keep "ER diagram (ERD)" in English. The result needs a native
     proofreader: flag it in the report.

   For every language: no em dashes (use commas, colons, or parentheses), and
   run the humanizer and `.claude/rules/sentence-clarity.md` passes on the
   result before handing it over, saying so.

3. Build the translated frontmatter:
   - Copy `date`, `template`, `category`, `tags`, `cover`, `socialImage`, and
     any `series` block verbatim from the English file
   - Set `lang: <lang>`
   - Set `translationOf: <slug>`
   - Translate `title`, `description` and `coverAlt` (when present)
   - Do NOT include `slug`: translations are routed via `translationOf`, not slug

4. Write the result to `src/content/posts/<slug>/<lang>.md` (`it.md`, `es.md`).

5. Report what was written and flag any sentences where the translation felt
   uncertain or where a technical term may need review. For `es`, also list
   the Spanish UI strings in `src/utils/languages.ts` as needing the same
   proofreading.

Do not commit the file. The user will review and edit it before committing.
