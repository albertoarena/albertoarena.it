Proofread a Spanish (es-ES) blog post or UI string file without rewriting it.

Arguments: `$ARGUMENTS` is a post slug (proofreads
`src/content/posts/<slug>/es.md` against `src/content/posts/<slug>/index.md`),
or a file path. With no argument, ask which one.

This is a second AI pass. It does not replace a native reader: say so in the
report when the text is going to a public audience.

## Rules

- Target variety: Spain Spanish (es-ES), simple prose for non-native readers,
  consistent tuteo (tú). Flag usages that sound Latin American.
- Preserve the author's voice, formatting, links and factual claims. Do not
  paraphrase. Change a sentence only for a real error, or report it as a
  style note.
- Never edit the file. Report only. The user decides what to apply.
- Do not touch: code blocks, inline code, filenames, URLs, quoted English
  text kept on purpose (such as rule blocks copied from a `CLAUDE.md`),
  "ER diagram (ERD)" (kept in English by choice), `***emphasis***`.
- No em dashes. Flag any that appear.

## Checks

1. Spelling, diacritics, and `¿ ¡` opening marks.
2. Agreement (gender, number, subject and verb), verb moods and tenses,
   prepositions.
   - es-ES tense check: Spain prefers the pretérito perfecto ("he
     actualizado") over the indefinido ("actualicé") for an action that is
     recent or still relevant to the reader's present. Check each past tense
     for that. Report it as a style item, and as an error only when the
     action is clearly inside the present ("Si dejaste de...").
     Do not flag the indefinido for a closed, narrated past event, or for a
     distant one ("escribí un artículo hace años").
   - es-ES vocabulary check: flag clearly Latin American vocabulary
     ("ahorita", "computadora", "carro", "platicar", "checar", "rentar").
     Words with both uses, such as "manejar" (to handle, in "manejar
     errores") or "se ve" for appearance, are style notes at most, and only
     when a plainer Spain form exists.
3. Calques from English: gerund constructions ("con X haciendo..."), literal
   idioms, false friends, unneeded anglicisms where a plain Spanish word
   exists. Technical terms that Spanish developers keep in English stay.
4. Meaning drift against `index.md`: numbers, claims, strength of hedges
   ("probably" must not become a certainty), quotes.
5. Sentence clarity per `.claude/rules/sentence-clarity.md`: repeated words,
   stacked negatives, bundled contrasts, ellipsis fragments.
6. For `src/utils/languages.ts`: the `es` entry strings, and how they render
   in context (for example the series line, which mixes in the series label).

## Output

1. **Errors**: a table of Location | Original | Correction | Reason.
2. **Meaning drift**: same table.
3. **Style (optional)**: same table, kept short.
4. One line on what is clean, and a verdict.

Label each item as an error or a style preference. Do not pad the list: if
something is a matter of taste, say so once and move on.
