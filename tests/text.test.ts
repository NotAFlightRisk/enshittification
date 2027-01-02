import { describe, expect, it } from 'vitest';
import { htmlToText, missingDates, missingNumbers, quoteFound } from '#lib/text.ts';

describe('quoteFound', () => {
  it('ignores case, spacing and curly quotes', () => {
    const page = 'We\u2019re making the\u00a0dislike   count private across YouTube.';
    expect(quoteFound("we're making the dislike count PRIVATE", page)).toBe(true);
  });

  it('fails a sentence the page never says', () => {
    expect(
      quoteFound('dislikes are gone forever', 'We are making the dislike count private.')
    ).toBe(false);
  });
});

describe('missingNumbers', () => {
  it('finds a number no source has', () => {
    expect(
      missingNumbers('It went from $9.99 to $10.99 in 2023.', 'now $10.99 since July 2023')
    ).toEqual(['$9.99']);
  });

  it('matches numbers however they are written', () => {
    expect(missingNumbers('$1,000 and $60', 'costs 1000 dollars, or 60.00 a month')).toEqual([]);
  });

  it('lets off a from price and a matching percentage', () => {
    const exempt = new Set(['9.99', '10%']);
    expect(missingNumbers('$9.99 to $10.99, a 10% rise', 'now $10.99', exempt)).toEqual([]);
  });
});

describe('missingDates', () => {
  it('finds a date whose day only turns up somewhere else', () => {
    const page = 'The app stops on December 18, 2024. Save 20 recipes at a time.';
    expect(missingDates('It stopped on 18 December and shut on 20 December.', page)).toEqual([
      '20 December'
    ]);
  });

  it.each([
    'Dec. 1st',
    '1st of December',
    '01 Dec',
    '12/1/2024',
    '2024-12-01',
    '1. Dezember',
    '01.12.2024',
    '12月1日'
  ])('reads %s', (written) => {
    expect(missingDates('It shut on 1 December 2024.', `ends ${written}`)).toEqual([]);
  });

  it("doesn't take 18 December for 1 December", () => {
    expect(missingDates('on 1 December', 'December 18 or 11 December')).toEqual(['1 December']);
  });
});

describe('htmlToText', () => {
  it('leaves an entity past the end of Unicode alone', () => {
    expect(htmlToText('<p>&#x110000;</p>')).toContain('&#x110000;');
  });

  it('reads text out of tags, entities and script data', () => {
    const html = '<p>Price: &pound;12.99</p><script>{"price":"\\u002410.99"}</script>';
    expect(htmlToText(html)).toContain('£12.99');
    expect(htmlToText(html)).toContain('$10.99');
  });
});
