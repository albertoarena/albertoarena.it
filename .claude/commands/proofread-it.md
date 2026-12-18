Proofread an Italian blog post or UI string file without rewriting it.

Arguments: `$ARGUMENTS` is a post slug (proofreads
`src/content/posts/<slug>/it.md` against `src/content/posts/<slug>/index.md`),
or a file path. With no argument, ask which one.

Same shape as `/proofread-es`, so the two reports read the same way. This is a
second AI pass. It does not replace a native reader: say so in the report
when the text is going to a public audience.

## Rules

- Target: standard modern Italian, simple prose for non-native readers,
  consistent "tu" (never "Lei" or "voi" for the reader). Match the voice of
  the other `it.md` posts in `src/content/posts/`.
- Preserve the author's voice, formatting, links and factual claims. Do not
  paraphrase. Change a sentence only for a real error, or report it as a
  style note.
- Never edit the file. Report only. The user decides what to apply.
- Do not touch: code blocks, inline code, filenames, URLs, quoted English
  text kept on purpose (such as rule blocks copied from a `CLAUDE.md`),
  `***emphasis***`.
- Terms: "diagramma ER" is the established Italian form in this blog. Other
  technical terms that Italian developers keep in English (commit, test,
  refactoring, framework, front end, suite) stay.
- No em dashes. Flag any that appear.

## Checks

1. Spelling, accents and apostrophes: `è` vs `e`, `perché`, `più`, `po'`,
   `qual è` (no apostrophe), elisions (`un'idea`, `un amico`, `un po'`),
   and doubled consonants.
2. Articles and prepositions: `il`/`lo`/`l'`/`gli`, articulated prepositions
   (`nel`, `sul`, `dei`), and agreement of gender and number.
3. Verbs: congiuntivo after verbs of opinion and doubt ("penso che sia"),
   the sequence of tenses in conditionals, and passato prossimo vs passato
   remoto. A recent or still-relevant action takes the passato prossimo
   ("ho aggiornato", not "aggiornai"). Scan every past tense and report each
   passato remoto in first-person narration as a style item.
4. Calques from English, explicitly: "con X che fa..." gerund-like chains,
   literal idioms, and false friends such as "eventualmente" (for
   "eventually"), "attualmente" (for "actually"), "assumere" (for "assume"),
   "realizzare" (for "realise"), and "argomento" used for "argument" (an
   "obiezione" or "tesi"). "Libreria" for a code library is a calque but is
   standard in Italian developer prose: accept it. Report each hit as a style
   note unless it changes the meaning.
5. Meaning drift against `index.md`: numbers, claims, strength of hedges
   ("probably" must not become a certainty), quotes.
6. Sentence clarity per `.claude/rules/sentence-clarity.md`: repeated words,
   stacked negatives, bundled contrasts, ellipsis fragments.
7. For `src/utils/languages.ts`: the `it` entry strings, and how they render
   in context (for example the series line, which mixes in the series label
   and may leave an English label next to an Italian connector).

## Output

1. **Errors**: a table of Location | Original | Correction | Reason.
2. **Meaning drift**: same table.
3. **Style (optional)**: same table, kept short.
4. One line on what is clean, and a verdict.

Label each item as an error or a style preference. Do not pad the list: if
something is a matter of taste, say so once and move on.
