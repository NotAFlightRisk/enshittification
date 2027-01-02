// plain-text helpers for checking an entry's words against the pages it cites

const entities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  ndash: '-',
  mdash: '-',
  hellip: '...',
  pound: '£',
  euro: '€',
  dollar: '$'
};

export const decodeEntities = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== '#') return entities[code.toLowerCase()] ?? match;
    const point =
      code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });

/** Everything readable in a page, script data included, since some sites keep the article there */
export function htmlToText(html: string) {
  const unescaped = html
    .replace(/\\u([\da-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\(["/])/g, '$1');
  return decodeEntities(unescaped.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
}

/** Lowercase, straight quotes, plain dashes, one space - so a quote matches however it's typeset */
export const normalise = (text: string) =>
  text
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[‐-―−]/g, '-')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** A query's words, normalised, so each one can match on its own */
export const words = (text: string) => normalise(text).split(' ').filter(Boolean);

export const quoteFound = (quote: string, text: string) =>
  normalise(text).includes(normalise(quote));

const number = /[$£€]?\d+(?:,\d{3})*(?:\.\d+)?%?/g;

/** "9.99" for "$9.99", "1000" for "1,000", "28" for "28%", "60" for "60.00" */
export const numberKey = (value: string) =>
  value
    .replace(/[$£€,%]/g, '')
    .replace(/\.0+$/, '')
    .replace(/(\.\d*?)0+$/, '$1');

export const numbersIn = (text: string) => [...new Set(text.match(number) ?? [])];

/** Numbers in the claim that no source text has */
export function missingNumbers(claim: string, sourceText: string, exempt: Set<string> = new Set()) {
  const found = new Set(numbersIn(sourceText).map(numberKey));
  return numbersIn(claim).filter((value) => {
    const key = numberKey(value);
    return !found.has(key) && !exempt.has(value.endsWith('%') ? `${key}%` : key);
  });
}

const locales = ['en-GB', 'en-US', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'sv', 'ja'];
const monthStyles = ['long', 'short'] as const;

/** Lowercase, with "Dec. 1st", "1st of December" and "01 December" boiled down to one shape */
const plainDates = (text: string) =>
  normalise(text)
    .replace(/(\d)(?:st|nd|rd|th)\b(?: of)?/g, '$1')
    .replace(/([a-z])\./g, '$1')
    .replace(/\b0(\d)/g, '$1');

/** A day and month the ways a page might write them, like "20 December", "Dec 20" and "12/20" */
function waysToWrite(date: Date) {
  const [month, day] = [date.getUTCMonth() + 1, date.getUTCDate()];
  const named = locales.flatMap((locale) =>
    monthStyles.map((style) =>
      date.toLocaleDateString(locale, { day: 'numeric', month: style, timeZone: 'UTC' })
    )
  );
  return [
    ...named,
    `${month}-${day}`,
    `${month}/${day}`,
    `${day}/${month}`,
    `${day}.${month}.\\d{4}`
  ].map(plainDates);
}

const dayAndMonth =
  /\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December)\b/g;

/** Dates in the claim, like "20 December", that no source text has in any usual form */
export function missingDates(claim: string, sourceText: string) {
  const text = plainDates(sourceText);
  return [...new Set(claim.match(dayAndMonth) ?? [])].filter((value) => {
    const ways = waysToWrite(new Date(`${value} 2024 UTC`))
      .join('|')
      .replaceAll('.', '\\.');
    return !new RegExp(`(?:^|\\D)(?:${ways})(?!\\d)`).test(text);
  });
}
