/*
  Pure helpers for the series social cards (scripts/generate-series-cards.mjs).
  Kept apart from the renderer so tests/series-card.test.ts can check the
  wording and the list-fitting rules without loading fonts or rendering.
*/

/** Most numbered titles that fit the two-column list at 1200x630. */
export const MAX_LISTED = 10;
/** Past MAX_LISTED, the card shows this many of the newest posts. */
export const LATEST_LISTED = 6;

/** Subtitle: the description up to its first colon, without a final period. */
export function cardSubtitle(description = '') {
  const cut = description.split(':')[0].trim();
  return cut.replace(/\.$/, '');
}

/**
 * Row label: the title up to its first ": ", ", " or ". " break, so
 * "Agent Teams: Why..." reads "Agent Teams". A colon inside a word
 * ("schema:show") is not a break.
 */
export function cardRowTitle(title) {
  return title.split(/[:,.] /)[0].trim();
}

/**
 * Rows for the numbered list. Up to MAX_LISTED posts are all shown with their
 * series position. A longer series shows its newest LATEST_LISTED posts, still
 * numbered by their real position, and `hidden` says how many were left out.
 */
export function cardRows(titles) {
  const short = titles.map(cardRowTitle);
  // Two posts can shorten to the same words. Those rows retry with the colon
  // break alone, then keep their full title if that still collides.
  const colon = titles.map((t) => t.split(': ')[0].trim());
  const clash = (list, i) => list.filter((t) => t === list[i]).length > 1;
  const all = titles.map((full, i) => ({
    n: i + 1,
    title: !clash(short, i) ? short[i] : !clash(colon, i) ? colon[i] : full,
  }));
  if (all.length <= MAX_LISTED) return { rows: all, hidden: 0 };
  const rows = all.slice(-LATEST_LISTED);
  return { rows, hidden: all.length - rows.length };
}

/** Eyebrow text: "SERIES · 10 ARTICLES" (singular for one). */
export function cardEyebrow(count) {
  return `Series · ${count} ${count === 1 ? 'article' : 'articles'}`;
}

/** Two columns filled row by row (01 left, 02 right, 03 left...), as in the model card. */
export function splitColumns(rows) {
  return [rows.filter((_, i) => i % 2 === 0), rows.filter((_, i) => i % 2 === 1)];
}

/** List type size: a short series gets larger rows so the card does not look empty. */
export function listFontSize(rowCount) {
  return rowCount <= 3 ? 30 : 24;
}
