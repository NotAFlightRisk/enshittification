import { describe, expect, it } from 'vitest';
import type { Line } from '#lib/data/types.ts';
import { blank, knownOf, narrow, order, read, tally, write, type Row } from '#lib/wall.ts';

const change = (key: string, date: string, extra: Partial<Line> = {}): Line => ({
  path: `/x/${key}`,
  serviceName: 'X',
  date,
  category: 'ads',
  severity: 1,
  status: 'in-force',
  title: key,
  ...extra
});

const rows: Row[] = [
  {
    id: 'tube',
    name: 'Tube',
    company: 'giant',
    owner: 'Giant',
    changes: [
      change('tube-ads', '2024-05-01'),
      change('tube-wall', '2016', { category: 'paywall', severity: 4 })
    ]
  },
  {
    id: 'pod',
    name: 'Pod',
    company: 'small',
    owner: 'Small Co',
    changes: [
      change('pod-soon', '2027-01-01', { severity: 5, status: 'scheduled' }),
      change('pod-price', '2025-02', { category: 'price-rise', severity: 3, title: "Pod's price" })
    ]
  }
];
const known = knownOf(rows);
const today = '2026-12-15';

describe('read', () => {
  it('starts blank with no query', () => {
    expect(read('', known)).toEqual({ picked: blank(), text: '', sort: 'worst', open: [] });
  });

  it('takes comma lists, folds old years together and drops unknown values', () => {
    const state = read('?kind=Ads,nope&year=2012,2024&owner=giant&sort=toString&open=pod', known);
    expect(state.picked).toMatchObject({
      kind: ['ads'],
      year: ['early', '2024'],
      owner: ['giant']
    });
    expect(state.sort).toBe('worst');
    expect(state.open).toEqual(['pod']);
  });

  it('round-trips through write', () => {
    const search = '?kind=ads,paywall&level=brutal&q=tube+ads&sort=az&open=tube';
    expect(write(read(search, known))).toBe(search);
    expect(write({ picked: blank(), text: '  ', sort: 'worst', open: [] })).toBe('');
  });
});

describe('narrow', () => {
  it('cuts rows to matching changes and drops empty ones', () => {
    const picked = { ...blank(), kind: ['paywall'] };
    const shown = narrow(rows, picked, '', today);
    expect(shown.map(({ row }) => row.id)).toEqual(['tube']);
    expect(shown[0]).toMatchObject({ early: 1, points: 8, levels: { brutal: 1 } });
  });

  it('matches every search word across name, owner and title', () => {
    expect(narrow(rows, blank(), 'small price', today).map(({ row }) => row.id)).toEqual(['pod']);
    expect(narrow(rows, blank(), 'small paywall', today)).toEqual([]);
  });

  it('matches the kind of change, and curly apostrophes as straight ones', () => {
    const paths = (text: string) =>
      narrow(rows, blank(), text, today).flatMap(({ changes }) => changes.map(({ path }) => path));
    expect(paths('paywall')).toEqual(['/x/tube-wall']);
    expect(paths('price rise')).toEqual(['/x/pod-price']);
    expect(paths('pod’s')).toEqual(['/x/pod-price']);
  });

  it('leaves scheduled changes out of points and the latest date', () => {
    const [, pod] = narrow(rows, blank(), '', today);
    expect(pod).toMatchObject({ points: 4, last: '2025-02' });
  });
});

describe('order and tally', () => {
  it('sorts worst, most, latest and A to Z', () => {
    const shown = narrow(rows, blank(), '', today);
    const ids = (sort: Parameters<typeof order>[1]) => order(shown, sort).map(({ row }) => row.id);
    expect(ids('worst')).toEqual(['tube', 'pod']);
    expect(ids('latest')).toEqual(['pod', 'tube']);
    expect(ids('az')).toEqual(['pod', 'tube']);
  });

  it('counts each facet as if its own picks were clear', () => {
    const counts = tally(rows, { ...blank(), kind: ['paywall'], level: ['brutal'] }, '');
    expect(counts.kind.get('ads')).toBe(1);
    expect(counts.level.get('annoying')).toBeUndefined();
    expect(counts.owner.get('giant')).toBe(1);
    expect(counts.owner.get('small')).toBeUndefined();
  });
});
