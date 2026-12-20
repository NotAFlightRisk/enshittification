import { describe, expect, it } from 'vitest';
import { bar, fromQuery, sections, toQuery, totals, verdict, type Plan } from '#lib/bill.ts';

const plan = (key: string, now: number, then: Plan['then'], extra: Partial<Plan> = {}): Plan => ({
  key,
  serviceId: key.split('/')[0],
  serviceName: key.split('/')[0],
  name: key.split('/')[1],
  region: 'US',
  currency: 'USD',
  billing: 'month',
  now,
  then,
  ...extra
});

const flix = plan('netflix/standard-us', 20, { 2020: { price: 10, kept: 12 } });
const zed = plan('zed/basic-us', 5, { 2020: null });
const acme = plan('acme/pro-us', 100, { 2020: { price: 90, kept: 120 } }, { billing: 'year' });
const brit = plan('netflix/standard-uk', 11, { 2020: null }, { region: 'UK', currency: 'GBP' });

describe('bill', () => {
  it('groups without Map.groupBy, for Safari before 17.4', () => {
    const native = Object.getOwnPropertyDescriptor(Map, 'groupBy')!;
    Reflect.deleteProperty(Map, 'groupBy');
    try {
      const ids = sections([zed, flix], 2020).flatMap(({ rows }) => rows.map(({ id }) => id));
      expect(ids).toEqual(['netflix', 'zed']);
    } finally {
      Object.defineProperty(Map, 'groupBy', native);
    }
  });

  it('puts popular services first and the rest A-Z', () => {
    const [top, rest] = sections([zed, acme, flix], 2020);
    expect(top).toMatchObject({ name: 'Popular', rows: [{ id: 'netflix' }] });
    expect(rest.rows.map(({ id }) => id)).toEqual(['acme', 'zed']);
  });

  it('leads popular with what was around that year, biggest rise first', () => {
    const fresh = plan('netflix/new-us', 20, { 2020: null });
    const spot = plan('spotify/premium-us', 15, { 2020: { price: 12 } });
    const mouse = plan('disney-plus/basic-us', 15, { 2020: { price: 5 } });
    const [top] = sections([fresh, spot, mouse], 2020);
    expect(top.rows.map(({ id }) => id)).toEqual(['disney-plus', 'spotify', 'netflix']);
  });

  it('filters rows by service or plan name', () => {
    expect(sections([zed, acme, flix], 2020, ' PRO ')).toMatchObject([{ rows: [{ id: 'acme' }] }]);
    expect(sections([zed], 2020, 'nothing')).toEqual([]);
  });

  it('adds up a year then and now, leaving out plans that did not exist', () => {
    const sums = totals([flix, zed, acme], 2020);
    expect(sums.fresh).toEqual([zed]);
    expect(sums).toMatchObject({ now: 340, then: 210, rise: 130, beyond: 340 - 264, all: 400 });
  });

  it('calls a rise that rounds to nothing the same, not +$0', () => {
    const flat = plan('acme/flat-us', 10, { 2020: { price: 10 } });
    const same = { figure: 'Same', words: 'as in 2020' };
    expect(verdict(totals([flat], 2020).rise, 'USD', 2020)).toEqual(same);
    expect(verdict(-0.4, 'USD', 2020)).toEqual(same);
    expect(verdict(-0.5, 'USD', 2020)).toEqual({
      figure: '−$1',
      words: 'a year less than in 2020'
    });
  });

  it('splits a bar into the old price, inflation and the rise beyond it', () => {
    expect(bar(flix, 2020)).toMatchObject({ base: 120, inflation: 24, beyond: 96, gap: 0 });
    expect(bar(acme, 2020)).toMatchObject({ base: 90, inflation: 10, beyond: 0, gap: 20 });
  });

  it('round-trips the query string and drops what it does not know', () => {
    const query = toQuery({ region: 'UK', plans: [flix.key, acme.key], year: 2015 });
    expect(query).toBe('?region=UK&plans=netflix/standard-us,acme/pro-us&year=2015');
    expect(fromQuery(query.replace('&year', ',nope&year'), [flix, acme], [2015])).toEqual({
      region: 'UK',
      plans: [flix.key, acme.key],
      year: 2015
    });
    expect(fromQuery('?region=FR&year=1999', [], [2015])).toEqual({ plans: [] });
  });

  it('takes the region from the plans when an old link has none', () => {
    expect(fromQuery(`?plans=${brit.key}&year=2015`, [flix, brit], [2015])).toMatchObject({
      region: 'UK',
      plans: [brit.key]
    });
  });
});
