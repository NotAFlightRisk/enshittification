import { data } from '#lib/server/data.ts';
import { line } from '#lib/data/types.ts';

export const load = () => ({ changes: data().changes.map(line) });
