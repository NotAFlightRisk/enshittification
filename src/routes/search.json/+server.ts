import { json } from '@sveltejs/kit';
import { data } from '#lib/server/data.ts';
import type { Index } from '#lib/search.ts';

export const prerender = true;

export function GET() {
  const { services, companies, changes } = data();
  const owned = (id: string) => services.filter(({ company }) => company === id);
  const index: Index = {
    services: services.map(({ service, name, companyName, changes }) => ({
      id: service,
      name,
      owner: companyName,
      count: changes.length
    })),
    companies: companies.map(({ id, name }) => ({
      id,
      name,
      count: owned(id).reduce((total, { changes }) => total + changes.length, 0)
    })),
    changes: changes.map(({ path, serviceName, category, severity, status, title }) => ({
      path,
      service: serviceName,
      kind: category,
      severity,
      status,
      title
    }))
  };
  return json(index);
}
