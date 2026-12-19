import { data } from '#lib/server/data.ts';
import { baseline, latestMonth, league, leagueRow } from '#lib/prices.ts';

export const load = () => {
  const { plans, cpi, built } = data();
  const { ranked, newer } = league(plans, cpi, baseline, built);
  return {
    ranked: ranked.map(leagueRow),
    newer: newer.map(leagueRow),
    cpiTo: { US: latestMonth(cpi.US), UK: latestMonth(cpi.UK) }
  };
};
