import { effectiveOf, firstSentence } from '#lib/data/check.ts';
import { formatDate, shortDate, yearOf } from '#lib/dates.ts';
import { listOf, plural } from '#lib/format.ts';
import { groupBy } from '#lib/group.ts';
import {
  isHollow,
  type Category,
  type Entry,
  type PlanHistory,
  type Service
} from '#lib/data/types.ts';

// the words people search with, per kind of change
export const nouns: Record<Category, [string, string]> = {
  'price-rise': ['price rise', 'price rises'],
  ads: ['ad change', 'ad changes'],
  paywall: ['paywall', 'paywalls'],
  'removed-feature': ['removed feature', 'removed features'],
  'api-restriction': ['API restriction', 'API restrictions'],
  tracking: ['tracking change', 'tracking changes'],
  'lock-out': ['lock-out', 'lock-outs'],
  bricked: ['bricked purchase', 'bricked purchases'],
  ai: ['AI feature pushed in', 'AI features pushed in']
};

/** The kinds of change a list has most of, as you'd say them */
export function topKinds(changes: Entry[], count = 3) {
  const tally = groupBy(changes, ({ category }) => category);
  return [...tally.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, count)
    .map(([category]) => nouns[category][0]);
}

// Metadata shows at most three names; the page keeps its complete service list.
export function metadataServiceNames(
  changes: Pick<Entry, 'serviceName'>[],
  services: string[] = []
) {
  const counts = new Map(services.map((name) => [name, 0]));
  for (const { serviceName } of changes)
    counts.set(serviceName, (counts.get(serviceName) ?? 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);
  const names = ranked.slice(0, 3).map(([name]) => name);
  if (ranked.length > names.length) names.push(`${ranked.length - names.length} more`);
  return listOf(names);
}

export const firstYear = (changes: Entry[]) => Math.min(...changes.map(({ date }) => yearOf(date)));

export function serviceTitle(service: Service) {
  return `${service.name}: every ${listOf(topKinds(service.changes))} since ${firstYear(service.changes)}, dated`;
}

type Dated = Pick<Entry, 'date' | 'status'>;

/** Changes in force or tried by a day, leaving out ones only announced */
export const happenedBy = <T extends Dated>(changes: T[], today: string) =>
  changes.filter(({ date, status }) => date <= today && status !== 'scheduled');

/** Changes announced and not in force yet, soonest first, leaving out any whose day has passed */
export const comingBy = (changes: Entry[], today: string) =>
  changes
    .filter(
      ({ date, effective = date, status }) =>
        status === 'scheduled' && effective >= today.slice(0, effective.length)
    )
    .toSorted((a, b) => effectiveOf(a).localeCompare(effectiveOf(b)));

/** The newest change that has actually happened, so a scheduled one doesn't count as the latest */
export const latestOf = <T extends Dated>(changes: T[], today: string) =>
  happenedBy(changes, today)[0] ?? changes[0];

const stuckBy = <T extends Dated>(changes: T[], today: string) =>
  happenedBy(changes, today).filter(({ status }) => !isHollow(status));

/** The most serious change that happened and stuck, the newest if there's a tie */
export function worstOf(changes: Entry[], today: string): Entry | undefined {
  const stuck = stuckBy(changes, today);
  return stuck.reduce(
    (worst, change) => (change.severity > worst.severity ? change : worst),
    stuck[0]
  );
}

/** What a change weighs in a ranking, each grade double the one below, so one 5 beats fifteen 1s */
export const points = ({ severity }: Pick<Entry, 'severity'>) => 2 ** (severity - 1);

/** A service's record: the points of every change that happened and stuck */
export const record = (changes: (Dated & Pick<Entry, 'severity'>)[], today: string) =>
  stuckBy(changes, today).reduce((total, change) => total + points(change), 0);

/** Worst record first */
export const rankServices = (services: Service[], today: string) =>
  services.toSorted((a, b) => record(b.changes, today) - record(a.changes, today));

export function serviceDescription(service: Service, today: string) {
  const latest = latestOf(service.changes, today);
  return `${plural(service.changes.length, 'change')} at ${service.name} since ${firstYear(service.changes)}, each dated and sourced. The latest, ${shortDate(latest.date)}: ${latest.title}.`;
}

/** "November 2021" for a full date, which is plenty for a page title */
const titleDate = (date: string) => formatDate(date.length === 10 ? date.slice(0, 7) : date);

export function changeTitle(entry: Entry) {
  return entry.question
    ? `${entry.question} ${titleDate(entry.date)}`
    : `${entry.title}, ${titleDate(entry.date)}`;
}

export const changeDescription = (entry: Entry) => firstSentence(entry.what_changed);

/** Thin pages stay out of the index until there's more on them */
export const changeIndexed = (entry: Entry) => Boolean(entry.question) || entry.sources.length > 1;
export const listIndexed = (changes: Entry[]) => changes.length >= 5;

/** "12 ad changes at 3 services since 2019", the line under a list's heading */
export function listLede(changes: Entry[], [one, many] = ['change', 'changes']) {
  const services = new Set(changes.map(({ service }) => service)).size;
  return `${plural(changes.length, one, many)} at ${plural(services, 'service')} since ${firstYear(changes)}.`;
}

/** "YouTube Premium" for plans called "YouTube Premium" and "YouTube Premium Family" */
export function productName(service: Service | { name: string; plans: PlanHistory[] }) {
  const names = service.plans.map(({ name }) => name.split(' '));
  if (!names.length) return service.name;
  const common: string[] = [];
  const shortest = Math.min(...names.map((words) => words.length));
  for (let index = 0; index < shortest; index++) {
    if (!names.every((words) => words[index] === names[0][index])) break;
    common.push(names[0][index]);
  }
  const product = common.join(' ');
  if (!product) return service.name;
  return product.startsWith(service.name) ? product : `${service.name} ${product}`;
}
