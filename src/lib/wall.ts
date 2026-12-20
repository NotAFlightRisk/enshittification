import {
  categories,
  levelOf,
  levels,
  statuses,
  type Level,
  type Line,
  type Logo
} from '#lib/data/types.ts';
import { yearOf } from '#lib/dates.ts';
import { latestOf, record } from '#lib/seo.ts';
import { yearsBetween } from '#lib/strip.ts';
import { normalise } from '#lib/text.ts';

export interface Row {
  id: string;
  name: string;
  logo?: Logo;
  company: string;
  owner: string;
  changes: Line[];
}

export interface Shown {
  row: Row;
  changes: Line[];
  levels: Record<Level, number>;
  early: number;
  points: number;
  last: string;
}

export const facets = ['kind', 'level', 'status', 'year', 'owner'] as const;
export type Facet = (typeof facets)[number];
export type Picked = Record<Facet, string[]>;
export type Known = Record<Facet | 'open', string[]>;

export const sorts = { worst: 'Worst', most: 'Most', latest: 'Latest', az: 'A-Z' } as const;
export type Sort = keyof typeof sorts;

export interface State {
  picked: Picked;
  text: string;
  sort: Sort;
  open: string[];
}

// the timeline starts here, and anything older is only counted
export const start = 2018;

const bucketOf = (date: string) => (yearOf(date) < start ? 'early' : String(yearOf(date)));

export const blank = (): Picked => ({ kind: [], level: [], status: [], year: [], owner: [] });

function valueOf(facet: Facet, change: Line, row: Row) {
  if (facet === 'kind') return change.category;
  if (facet === 'level') return levelOf(change.severity);
  if (facet === 'status') return change.status;
  if (facet === 'year') return bucketOf(change.date);
  return row.company;
}

const words = (text: string) => normalise(text).split(' ').filter(Boolean);

const says = (row: Row, change: Line, query: string[]) => {
  const kind = categories[change.category];
  const haystack = normalise(`${row.name} ${row.owner} ${change.title} ${kind}`);
  return query.every((word) => haystack.includes(word));
};

/** The facets a change fails, or nothing at all when the search already rules it out */
function misses(change: Line, row: Row, picked: Picked, query: string[]) {
  if (!says(row, change, query)) return undefined;
  return facets.filter(
    (facet) => picked[facet].length && !picked[facet].includes(valueOf(facet, change, row))
  );
}

/** Counts for every facet value, each facet counted as if its own picks were clear */
export function tally(rows: Row[], picked: Picked, text: string) {
  const counts = Object.fromEntries(facets.map((facet) => [facet, new Map<string, number>()]));
  const query = words(text);
  for (const row of rows)
    for (const change of row.changes) {
      const missed = misses(change, row, picked, query);
      if (!missed || missed.length > 1) continue;
      for (const facet of missed.length ? missed : facets) {
        const value = valueOf(facet, change, row);
        counts[facet].set(value, (counts[facet].get(value) ?? 0) + 1);
      }
    }
  return counts as Record<Facet, Map<string, number>>;
}

/** Every row cut down to the changes that pass all the filters, empty rows dropped */
export function narrow(rows: Row[], picked: Picked, text: string, today: string): Shown[] {
  const query = words(text);
  return rows.flatMap((row) => {
    const changes = row.changes.filter(
      (change) => misses(change, row, picked, query)?.length === 0
    );
    if (!changes.length) return [];
    const levels: Record<Level, number> = { annoying: 0, shitty: 0, brutal: 0 };
    for (const { severity } of changes) levels[levelOf(severity)]++;
    return {
      row,
      changes,
      levels,
      early: changes.filter(({ date }) => yearOf(date) < start).length,
      points: record(changes, today),
      last: latestOf(changes, today).date
    };
  });
}

const orders: Record<Sort, (a: Shown, b: Shown) => number> = {
  worst: (a, b) => b.points - a.points || b.last.localeCompare(a.last),
  most: (a, b) => b.changes.length - a.changes.length || b.points - a.points,
  latest: (a, b) => b.last.localeCompare(a.last) || b.points - a.points,
  az: (a, b) => a.row.name.localeCompare(b.row.name, 'en', { sensitivity: 'base' })
};

export const order = (shown: Shown[], sort: Sort) => shown.toSorted(orders[sort]);

/** Mildest first, so the worst marks paint on top where they overlap */
export const layered = (changes: Line[]) =>
  changes.toSorted((a, b) => a.severity - b.severity || a.date.localeCompare(b.date));

/** Owners by id, from the rows */
export const ownersOf = (rows: Row[]) =>
  new Map(rows.map(({ company, owner }) => [company, owner]));

/** Year buckets newest first, ending with everything before the timeline starts */
export function yearsOf(rows: Row[]) {
  const latest = Math.max(
    start,
    ...rows.flatMap(({ changes }) => changes.map(({ date }) => yearOf(date)))
  );
  const years = yearsBetween(start, latest).toReversed().map(String);
  return [...years, 'early'];
}

/** Every value each facet can take, plus the service ids a row can open */
export const knownOf = (rows: Row[]): Known => ({
  kind: Object.keys(categories),
  level: Object.keys(levels),
  status: Object.keys(statuses),
  year: yearsOf(rows),
  owner: [...ownersOf(rows).keys()],
  open: rows.map(({ id }) => id)
});

export function labelOf(facet: Facet, value: string, owners: Map<string, string>) {
  if (facet === 'kind') return categories[value as keyof typeof categories] ?? value;
  if (facet === 'level') return levels[value as Level]?.name ?? value;
  if (facet === 'status') return statuses[value as keyof typeof statuses] ?? value;
  if (facet === 'year') return value === 'early' ? `Before ${start}` : value;
  return owners.get(value) ?? value;
}

const yearValue = (value: string) => (Number(value) < start ? 'early' : value);

/** Filters, sort and open rows from a query string, dropping values that match nothing */
export function read(search: string, known: Known): State {
  const query = new URLSearchParams(search);
  const list = (name: Facet | 'open') => {
    const values = (query.get(name) ?? '')
      .toLowerCase()
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const kept = values.map((value) => (name === 'year' ? yearValue(value) : value));
    return [...new Set(kept)].filter((value) => known[name].includes(value));
  };
  const sort = query.get('sort') ?? '';
  return {
    picked: Object.fromEntries(facets.map((facet) => [facet, list(facet)])) as Picked,
    text: query.get('q') ?? '',
    sort: Object.hasOwn(sorts, sort) ? (sort as Sort) : 'worst',
    open: list('open')
  };
}

/** The query string for a state, empty when nothing is set */
export function write({ picked, text, sort, open }: State) {
  const query = new URLSearchParams();
  for (const facet of facets) if (picked[facet].length) query.set(facet, picked[facet].join(','));
  if (text.trim()) query.set('q', text.trim());
  if (sort !== 'worst') query.set('sort', sort);
  if (open.length) query.set('open', open.join(','));
  const search = query.toString().replaceAll('%2C', ',');
  return search ? `?${search}` : '';
}
