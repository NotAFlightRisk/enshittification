import { data, stats } from '#lib/server/data.ts';
import { isSerious, line } from '#lib/data/types.ts';
import { yearsBefore } from '#lib/dates.ts';
import { board } from '#lib/incidents.ts';
import { baseline, league, planVariant } from '#lib/prices.ts';
import { comingBy, happenedBy } from '#lib/seo.ts';

export const load = () => {
  const { changes, plans, cpi, built } = data();
  const happened = happenedBy(changes, built);
  const coming = comingBy(changes, built);
  const [top] = league(plans, cpi, baseline, built).ranked;
  const serious = happened
    .filter((change) => isSerious(change) && change.date > yearsBefore(built, 1))
    .slice(0, 6);
  return {
    built,
    counts: stats(),
    board: board(happened, built),
    serious: serious.map(line),
    latest: happened
      .filter((change) => !serious.includes(change))
      .slice(0, 10)
      .map(line),
    coming: coming.slice(0, 6).map(line),
    more: Math.max(0, coming.length - 6),
    top: top && { name: `${top.plan.serviceName} ${planVariant(top.plan)}`, rise: top.rise }
  };
};
