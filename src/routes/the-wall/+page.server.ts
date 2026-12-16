import { data, stats } from '#lib/server/data.ts';
import { line } from '#lib/data/types.ts';
import type { Row } from '#lib/wall.ts';

export const load = () => {
  const { services, built } = data();
  const rows: Row[] = services.map(({ service, name, logo, company, companyName, changes }) => ({
    id: service,
    name,
    logo,
    company,
    owner: companyName,
    changes: changes.map(line)
  }));
  return { rows, today: built, counts: stats() };
};
