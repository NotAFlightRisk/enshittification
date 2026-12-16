import { monthOf, startOf } from '#lib/dates.ts';
import type { Cpi, PlanHistory, Step } from '#lib/data/types.ts';

export const charted = (plans: PlanHistory[]) => plans.filter((plan) => !plan.incomplete);

/** The month the price league measures every rise from */
export const baseline = '2020-01';

/** A plan's name without its old names or a repeat of its service's, as "Premium" or "Monthly" */
export function planVariant({ name, serviceName }: Pick<PlanHistory, 'name' | 'serviceName'>) {
  const short = name
    .replace(/\s*\(was [^)]*\)/, '')
    .replace(/,? was [^(]*?(?=\s*\(|$)/, '')
    .trim();
  const bare = short.startsWith(`${serviceName} `) ? short.slice(serviceName.length + 1) : short;
  const plain = bare.replace(/^\((.*)\)$/, '$1');
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}

/** The step in force on a day, or nothing if the plan hadn't launched */
export function stepAt(plan: PlanHistory, date: string): Step | undefined {
  const day = startOf(date);
  return plan.steps.findLast((step) => step.date <= day);
}

/** Steps that have actually happened by a day, so announced rises don't count yet */
export const stepsBy = (plan: PlanHistory, date: string) =>
  plan.steps.filter((step) => step.date <= startOf(date));

export const latestMonth = (cpi: Cpi) => Object.keys(cpi.monthly).sort().at(-1)!;

/** A month CPI can answer for: the one asked, or the latest published if that's later */
export const cpiMonth = (cpi: Cpi, date: string) =>
  monthOf(date) < latestMonth(cpi) ? monthOf(date) : latestMonth(cpi);

/** What a price from one month would be in another, by that country's CPI */
export function inflate(price: number, from: string, cpi: Cpi, to = latestMonth(cpi)) {
  const then = cpi.monthly[monthOf(from)];
  const now = cpi.monthly[cpiMonth(cpi, to)];
  return then && now ? (price * now) / then : undefined;
}

/** The like-for-like plan a plan renamed, if the data says so */
export const predecessor = (plan: PlanHistory, plans: PlanHistory[]) =>
  plan.like_for_like && plan.replaces
    ? plans.find(({ service, id }) => service === plan.service && id === plan.replaces)
    : undefined;

/** A plan's price on a day, following like-for-like renames back in time */
export function priceOn(plan: PlanHistory, date: string, plans: PlanHistory[]): number | undefined {
  const step = stepAt(plan, date);
  if (step) return step.price;
  const before = predecessor(plan, plans);
  return before && priceOn(before, date, plans);
}

/** Charted plans that had launched by a day */
export const launched = (plans: PlanHistory[], date: string) =>
  charted(plans).filter((plan) => stepsBy(plan, date).length);

/** Plans on sale on a day: launched by then, and not yet replaced by one that has */
export function onSale(plans: PlanHistory[], date: string) {
  const live = launched(plans, date);
  return live.filter(
    (plan) => !live.some((other) => other.service === plan.service && other.replaces === plan.id)
  );
}

export interface Rise {
  plan: PlanHistory;
  from: number;
  now: number;
  since: string;
  rise: number;
  inflation?: number;
}

/** A league row cut down to what a page shows */
export const leagueRow = ({ plan, ...rest }: Rise) => ({
  ...rest,
  key: plan.key,
  service: plan.service,
  serviceName: plan.serviceName,
  logo: plan.logo,
  variant: planVariant(plan),
  region: plan.region,
  billing: plan.billing,
  currency: plan.currency
});

export type LeagueRow = ReturnType<typeof leagueRow>;

/** Every current plan's rise since a day, ranked, plus the ones launched after it */
export function league(plans: PlanHistory[], cpi: Record<string, Cpi>, since: string, on: string) {
  const ranked: Rise[] = [];
  const newer: Rise[] = [];
  for (const plan of onSale(plans, on)) {
    const now = stepsBy(plan, on).at(-1)!.price;
    const then = priceOn(plan, since, plans);
    const start = then === undefined ? plan.steps[0] : { date: startOf(since), price: then };
    const inflated = inflate(start.price, start.date, cpi[plan.region], on);
    const row = {
      plan,
      from: start.price,
      now,
      since: start.date,
      rise: now / start.price - 1,
      inflation: inflated && inflated / start.price - 1
    };
    (then === undefined ? newer : ranked).push(row);
  }
  const order = (a: Rise, b: Rise) => b.rise - a.rise || a.plan.key.localeCompare(b.plan.key);
  return { ranked: ranked.sort(order), newer: newer.sort(order) };
}
