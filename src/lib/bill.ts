import { yearOf } from '#lib/dates.ts';
import { money } from '#lib/format.ts';
import { groupBy } from '#lib/group.ts';
import { baseline } from '#lib/prices.ts';
import { currencies, type Logo, type Region } from '#lib/data/types.ts';

export interface Then {
  price: number;
  kept?: number;
}

export interface Plan {
  key: string;
  serviceId: string;
  serviceName: string;
  logo?: Logo;
  name: string;
  region: Region;
  currency: string;
  billing: 'month' | 'year';
  now: number;
  then: Record<number, Then | null>;
}

export interface Row {
  id: string;
  name: string;
  logo?: Logo;
  plans: Plan[];
}

export interface Query {
  region: Region;
  plans: string[];
  year: number;
}

const popular = [
  'netflix',
  'spotify',
  'amazon-prime',
  'youtube',
  'disney-plus',
  'apple-music',
  'microsoft-365',
  'xbox-game-pass',
  'playstation',
  'apple-tv',
  'hbo-max',
  'apple-one'
];

export const regions = Object.keys(currencies) as Region[];
export const perShort = { month: 'mo', year: 'yr' } as const;
const perYear = { month: 12, year: 1 } as const;

export const yearly = (plan: Plan, price: number) => price * perYear[plan.billing];

export const cash = (amount: number, currency: string) =>
  money(Math.round(Math.abs(amount) * 100) / 100, currency);

export const whole = (amount: number, currency: string) =>
  money(Math.round(Math.abs(amount)), currency);

const signed = (amount: number, currency: string) =>
  `${amount < 0 ? '−' : '+'}${whole(amount, currency)}`;

/** The headline figure and the words after it, or "Same" when it rounds to nothing */
export const verdict = (rise: number, currency: string, year: number) =>
  Math.round(Math.abs(rise))
    ? {
        figure: signed(rise, currency),
        words: `a year ${rise < 0 ? 'less' : 'more'} than in ${year}`
      }
    : { figure: 'Same', words: `as in ${year}` };

export const usualYear = yearOf(baseline);

export const startYear = (years: number[]) =>
  years.includes(usualYear) ? usualYear : years.at(-1)!;

/** One row per service matching a search, popular ones by their rise since a year, the rest A-Z */
export function sections(plans: Plan[], year: number, search = '') {
  const needle = search.trim().toLowerCase();
  const hits = plans.filter(({ serviceName, name }) =>
    `${serviceName} ${name}`.toLowerCase().includes(needle)
  );
  const rows = [...groupBy(hits, ({ serviceId }) => serviceId)].map(([id, list]): Row => ({
    id,
    name: list[0].serviceName,
    logo: list[0].logo,
    plans: list
  }));
  const rank = (id: string) => popular.indexOf(id);
  const rise = ({ plans }: Row) =>
    Math.max(...plans.map(({ now, then }) => (then[year] ? now / then[year].price : 0)));
  return [
    {
      name: 'Popular',
      rows: rows
        .filter(({ id }) => rank(id) >= 0)
        .sort((a, b) => rise(b) - rise(a) || rank(a.id) - rank(b.id))
    },
    {
      name: 'Everything else',
      rows: rows.filter(({ id }) => rank(id) < 0).sort((a, b) => a.name.localeCompare(b.name))
    }
  ].filter(({ rows }) => rows.length);
}

/** What the ticked plans cost a year then against now, for the ones that existed that year */
export function totals(chosen: Plan[], year: number) {
  const known = chosen.filter((plan) => plan.then[year]);
  const sum = (list: Plan[], price: (plan: Plan) => number) =>
    list.reduce((total, plan) => total + yearly(plan, price(plan)), 0);
  const now = sum(known, (plan) => plan.now);
  const then = sum(known, (plan) => plan.then[year]!.price);
  const kept = sum(known, (plan) => plan.then[year]!.kept ?? plan.then[year]!.price);
  return {
    known,
    fresh: chosen.filter((plan) => !plan.then[year]),
    now,
    then,
    rise: now - then,
    beyond: now - kept,
    all: sum(chosen, (plan) => plan.now)
  };
}

export type Totals = ReturnType<typeof totals>;

/** One plan's yearly bar: the old price, inflation on top, then the rise beyond it or the gap */
export function bar(plan: Plan, year: number) {
  const { price, kept: inflated = price } = plan.then[year]!;
  const old = yearly(plan, price);
  const kept = yearly(plan, inflated);
  const now = yearly(plan, plan.now);
  return {
    old,
    now,
    over: now - kept,
    top: Math.max(old, kept, now),
    base: Math.min(old, now),
    inflation: Math.max(0, Math.min(now, kept) - old),
    beyond: Math.max(0, now - Math.max(old, kept)),
    gap: Math.max(0, Math.max(old, kept) - now)
  };
}

/** The query string that brings the same bill back */
export function toQuery({ region, plans, year }: Query) {
  const list = plans.length ? `&plans=${plans.map(encodeURI).join(',')}` : '';
  return `?region=${region}${list}&year=${year}`;
}

/** Reads a bill back from a query string, dropping whatever it doesn't recognise */
export function fromQuery(search: string, plans: Plan[], years: number[]): Partial<Query> {
  const params = new URLSearchParams(search);
  const year = Number(params.get('year'));
  const known = new Map(plans.map((plan) => [plan.key, plan]));
  const picked = (params.get('plans')?.split(',') ?? []).filter((key) => known.has(key));
  return {
    region: regions.find((id) => id === params.get('region')) ?? known.get(picked[0] ?? '')?.region,
    plans: picked,
    year: years.includes(year) ? year : undefined
  };
}

export type Part = ReturnType<typeof bar>;
