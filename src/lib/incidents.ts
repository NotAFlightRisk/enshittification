import { startOf, yearsBefore } from '#lib/dates.ts';
import { isHollow, levelOf, line, type Entry, type Line } from '#lib/data/types.ts';

/** What resets each of the board's smaller counters */
const resets = {
  'price-rise': ({ category }: Entry) => category === 'price-rise',
  ads: ({ category }: Entry) => category === 'ads',
  loss: ({ severity, status }: Entry) => levelOf(severity) === 'danger' && !isHollow(status)
};

export type Reset = keyof typeof resets;

const day = 86_400_000;

/** Whole days from one date to another, a partial date counting from its first day */
export const daysBetween = (from: string, to: string) =>
  Math.max(0, Math.floor((Date.parse(startOf(to)) - Date.parse(startOf(from))) / day));

/** The longest gap between changes in the last five years, and the change that ended it */
export function longestRun(happened: Entry[], today: string) {
  const since = yearsBefore(today, 5);
  const oldestFirst = happened.filter(({ date }) => startOf(date) > since).toReversed();
  let best: { days: number; ended?: Line } = { days: 0 };
  for (const [index, change] of oldestFirst.entries()) {
    const days = index ? daysBetween(oldestFirst[index - 1].date, change.date) : 0;
    if (days > best.days) best = { days, ended: line(change) };
  }
  return best;
}

/** The changes each counter on the board runs from, given changes that happened, newest first */
export function board(happened: Entry[], today: string) {
  const newest = (test: (change: Entry) => boolean) => {
    const found = happened.find(test);
    return found && line(found);
  };
  return {
    last: newest(() => true),
    counters: (Object.keys(resets) as Reset[]).flatMap((id) => {
      const change = newest(resets[id]);
      return change ? [{ id, change }] : [];
    }),
    best: longestRun(happened, today)
  };
}

export type Board = ReturnType<typeof board>;
