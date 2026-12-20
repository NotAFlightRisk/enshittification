import { render } from 'svelte/server';
import PriceChart from '../src/lib/components/PriceChart.svelte';
import PriceLeague from '../src/routes/prices/+page.svelte';
import { describe, expect, it } from 'vitest';
import { priceChart } from '#lib/chart.ts';
import { inflate, league, leagueRow, onSale, priceOn } from '#lib/prices.ts';
import type { Cpi, PlanHistory } from '#lib/data/types.ts';

const cpi = (monthly: Record<string, number>): Cpi => ({
  region: 'US',
  series: 'test',
  name: 'test',
  source: '',
  licence: '',
  updated: '2026-11-01',
  monthly
});
const us = cpi({ '2018-01': 100, '2020-01': 100, '2023-01': 110, '2026-10': 120 });

const plan = (
  id: string,
  steps: [string, number][],
  extra: Partial<PlanHistory> = {}
): PlanHistory => ({
  id,
  name: id,
  region: 'US',
  currency: 'USD',
  billing: 'month',
  since: steps[0][0],
  price: steps[0][1],
  source: { url: '', publisher: '', kind: 'press', published: '', archive: '', quote: '' },
  service: 'tubely',
  serviceName: 'Tubely',
  key: `tubely/${id}`,
  steps: steps.map(([date, price]) => ({ date, price })),
  ...extra
});

describe('prices', () => {
  it('keeps a price up with inflation, to the latest month there is', () => {
    expect(inflate(10, '2020-01-15', us, '2027-06-01')).toBeCloseTo(12);
  });

  it('follows a like-for-like rename back in time', () => {
    const red = plan('red', [['2015-10-01', 9.99]]);
    const premium = plan('premium', [['2018-06-01', 11.99]], {
      replaces: 'red',
      like_for_like: true
    });
    expect(priceOn(premium, '2017-01-01', [red, premium])).toBe(9.99);
  });

  it("doesn't borrow a price from a plan that only got replaced", () => {
    const old = plan('old', [['2015-10-01', 9.99]]);
    const bundle = plan('bundle', [['2021-06-01', 14.99]], { replaces: 'old' });
    expect(priceOn(bundle, '2020-01-01', [old, bundle])).toBeUndefined();
  });

  it('keeps selling a plan until its replacement has launched', () => {
    const old = plan('old', [['2018-01-01', 10]]);
    const next = plan('next', [['2027-01-01', 12]], { replaces: 'old', like_for_like: true });
    expect(onSale([old, next], '2026-11-18').map(({ id }) => id)).toEqual(['old']);
    expect(onSale([old, next], '2027-02-01').map(({ id }) => id)).toEqual(['next']);
  });

  it('ranks the plans from 2020 and lists the newer ones apart', () => {
    const steady = plan('steady', [
      ['2018-01-01', 10],
      ['2023-01-01', 11]
    ]);
    const steep = plan('steep', [
      ['2018-01-01', 10],
      ['2023-01-01', 15]
    ]);
    const fresh = plan('fresh', [
      ['2022-01-01', 5],
      ['2024-01-01', 6]
    ]);
    const { ranked, newer } = league(
      [steady, steep, fresh],
      { US: us, UK: us },
      '2020-01',
      '2026-11-18'
    );
    expect(ranked.map(({ plan }) => plan.id)).toEqual(['steep', 'steady']);
    expect(ranked[0].rise).toBeCloseTo(0.5);
    expect(ranked[0].inflation).toBeCloseTo(0.2);
    expect(newer.map(({ plan }) => plan.id)).toEqual(['fresh']);
  });
});

it('gives the newer plans section and its scrollable table distinct accessible names', () => {
  const fresh = plan('fresh', [['2022-01-01', 5]]);
  const { ranked, newer } = league([fresh], { US: us }, '2020-01', '2026-11-18');
  const data = {
    ranked: ranked.map(leagueRow),
    newer: newer.map(leagueRow),
    cpiTo: { US: '2026-11', UK: '2026-10' }
  };
  const { body } = render(PriceLeague, { props: { data } });
  const sectionLabel = body.match(/<section aria-labelledby="([^"]+)"/)?.[1];
  const scrollerLabel = body.match(/role="region" aria-labelledby="([^"]+)"/)?.[1];

  expect(sectionLabel).toBe('newer');
  expect(scrollerLabel).toBeDefined();
  expect(scrollerLabel).not.toBe(sectionLabel);
  expect(body).toContain(`<caption id="${scrollerLabel}"`);
  // Each country's CPI is labelled with its own latest month, not the US one.
  expect(body).toContain('November 2026');
  expect(body).toContain('October 2026');
});

it('marks crowded in-between price labels as minor for narrow screens', () => {
  const crowdedPlan = plan('standard', [
    ['2018-01-01', 7.99],
    ['2018-07-01', 8.99],
    ['2019-01-01', 9.99],
    ['2021-06-01', 12.99],
    ['2025-01-01', 13.99],
    ['2026-06-01', 15.99],
    ['2026-10-01', 17.99]
  ]);
  const chart = priceChart(crowdedPlan, us, '2026-11-18');
  expect(chart.points.map((point) => Boolean(point.minor))).toEqual([
    false,
    true,
    true,
    false,
    true,
    true,
    false
  ]);
  expect(chart.points[1].below).toBe(true);

  const { body } = render(PriceChart, {
    props: { chart, currency: 'USD', service: 'tubely', label: 'Standard plan' }
  });
  const minorMatches = body.match(/class="point[^"]*\bminor\b/g);
  expect(minorMatches).toHaveLength(4);
});
