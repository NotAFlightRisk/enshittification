import {
  loadCompanies,
  loadCpi,
  loadLogos,
  loadRedirects,
  loadServices,
  type Logos
} from '#lib/data/load.ts';
import { effectiveOf } from '#lib/data/check.ts';
import { startOf, today } from '#lib/dates.ts';
import type {
  Change,
  Company,
  Dataset,
  Entry,
  Logo,
  Plan,
  PlanHistory,
  Redirect,
  Service,
  ServiceFile
} from '#lib/data/types.ts';

/** Newest first, with the more precise of two equal dates first */
export const newestFirst = (a: { date: string }, b: { date: string }) =>
  startOf(b.date).localeCompare(startOf(a.date)) || b.date.length - a.date.length;

export function history(file: ServiceFile & Pick<PlanHistory, 'logo'>, plan: Plan): PlanHistory {
  const moves = file.changes
    .flatMap((change) =>
      (change.prices ?? [])
        .filter((move) => move.plan === plan.id)
        .map((move) => ({ date: effectiveOf(change), price: move.to, change: change.id }))
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    ...plan,
    service: file.service,
    serviceName: file.name,
    logo: file.logo,
    key: `${file.service}/${plan.id}`,
    steps: [{ date: startOf(plan.since), price: plan.price }, ...moves]
  };
}

/** The service's own logo, or its company's if it hasn't got one */
function logoOf(
  { service, company }: Pick<ServiceFile, 'service' | 'company'>,
  logos: Logos
): Logo | undefined {
  const own = logos.services.find(({ id }) => id === service);
  const file = own ?? logos.companies.find(({ id }) => id === company);
  if (!file) return;
  const src = `/logos/${own ? 'services' : 'companies'}/${file.id}.svg`;
  return file.fill?.startsWith('#') ? { src, colour: file.fill } : { src };
}

const entryOf = (file: ServiceFile & Pick<Entry, 'logo'>, change: Change): Entry => ({
  ...change,
  service: file.service,
  serviceName: file.name,
  logo: file.logo,
  key: `${file.service}/${change.id}`,
  path: `/${file.service}/${change.id}`
});

export function dataset(): Dataset {
  const companies = loadCompanies().raw as Company[];
  const files = loadServices().map(({ raw }) => raw as ServiceFile);
  const logos = loadLogos();
  const services: Service[] = files
    .map(({ changes, plans = [], ...file }) => {
      const logo = logoOf(file, logos);
      return {
        ...file,
        logo,
        companyName: companies.find(({ id }) => id === file.company)?.name ?? file.company,
        changes: changes
          .map((change) => entryOf({ ...file, logo, changes }, change))
          .sort(newestFirst),
        plans: plans.map((plan) => history({ ...file, logo, changes, plans }, plan))
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    built: today(),
    companies,
    services,
    changes: services.flatMap(({ changes }) => changes).sort(newestFirst),
    plans: services.flatMap(({ plans }) => plans),
    cpi: { US: loadCpi('US'), UK: loadCpi('UK') },
    redirects: (loadRedirects()?.raw as Redirect[] | undefined) ?? []
  };
}
