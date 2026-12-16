<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity';
  import Card from '#lib/components/Card.svelte';
  import ChangeList from '#lib/components/ChangeList.svelte';
  import Crumbs from '#lib/components/Crumbs.svelte';
  import Facts from '#lib/components/Facts.svelte';
  import Legend from '#lib/components/Legend.svelte';
  import Logo from '#lib/components/Logo.svelte';
  import Pictogram from '#lib/components/Pictogram.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Track from '#lib/components/Track.svelte';
  import { formatDate } from '#lib/dates.ts';
  import { plural } from '#lib/format.ts';
  import { categories, levelOf, levels, type Category } from '#lib/data/types.ts';

  let { data } = $props();
  const { service, worst } = $derived(data);
  const kinds = $derived(
    (Object.keys(categories) as Category[]).filter((kind) =>
      service.changes.some(({ category }) => category === kind)
    )
  );
  const crumbs = $derived([
    { name: 'Home', path: '/' },
    { name: service.name, path: `/${service.service}` }
  ]);

  const hidden = new SvelteSet<string>();
  const toggle = (kind: string) => (hidden.has(kind) ? hidden.delete(kind) : hidden.add(kind));
</script>

<Seo
  title={data.title}
  description={data.description}
  path="/{service.service}"
  {crumbs}
  alt="{service.name}: {plural(service.changes.length, 'change')} from {data.from} to {data.to}."
/>

<header class="page-head">
  <Crumbs {crumbs} />
  <h1>
    {#if service.logo}<Logo logo={service.logo} name={service.name} />{/if}
    {service.name}
  </h1>
  <p>
    Owned by <a href="/company/{data.company.id}">{data.company.name}</a>.
    {plural(service.changes.length, 'change')} since {data.from}.
  </p>
</header>

{#if worst}
  <div class="worst">
    <Card
      change={worst}
      tag="Worst so far"
      note="{levels[levelOf(worst.severity)].name}, {formatDate(worst.date)}"
      big
    />
  </div>
{/if}

<figure class="timeline">
  <Track changes={service.changes} from={data.from} to={data.to} axis />
  <figcaption><Legend /></figcaption>
</figure>

<div class="split">
  <div class="side">
    <Facts
      name={service.name}
      owner={data.company.name}
      from={data.from}
      changes={service.changes}
      plans={data.plans}
      history={data.hasPrices ? `/${service.service}/price-history` : undefined}
    />
  </div>

  <section class="history" aria-labelledby="every">
    <h2 id="every">Every change</h2>
    {#if kinds.length > 1}
      <div class="filters" role="group" aria-label="Show kinds of change">
        {#each kinds as kind (kind)}
          <button type="button" aria-pressed={!hidden.has(kind)} onclick={() => toggle(kind)}>
            <Pictogram {kind} />{categories[kind]}
          </button>
        {/each}
      </div>
    {/if}
    {#each data.years as [year, changes] (year)}
      <section class="year" hidden={changes.every(({ category }) => hidden.has(category))}>
        <h3><a href="/year/{year}">{year}</a></h3>
        <ChangeList {changes} showService={false} {hidden} />
      </section>
    {/each}
  </section>
</div>

<aside class="further" aria-labelledby="further">
  <h2 id="further">Further reading</h2>
  <ul>
    <li>
      <a href="/company/{data.company.id}">Everything from {data.company.name}</a>
    </li>
    {#if service.crw}
      <li><a href={service.crw} rel="external">{service.name} on Consumer Rights Wiki</a></li>
    {/if}
    {#if service.wikipedia}
      <li><a href={service.wikipedia} rel="external">{service.name} on Wikipedia</a></li>
    {/if}
    <li><a href={service.url} rel="external">{service.name}'s own site</a></li>
  </ul>
</aside>

<style>
  h1 {
    --logo-size: 0.8em;
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .worst {
    max-width: 56rem;
    margin-top: var(--space-6);
  }

  .timeline {
    --track-mark: 1rem;
    --track-height: 2.5rem;
    display: grid;
    gap: var(--space-4);
    margin-block: var(--space-7);
    padding: var(--space-5);
    border: var(--medium) solid var(--edge);
    background: var(--paper);
  }

  .split {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 22rem;
    grid-template-areas: 'history side';
    gap: var(--space-7);
    align-items: start;
  }

  .side {
    grid-area: side;
  }

  .history {
    grid-area: history;
    display: grid;
    gap: var(--space-5);
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);

    & button {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1) var(--space-3);
      border: var(--medium) solid var(--ink);
      background: var(--paper);
      font-weight: 600;
      cursor: pointer;

      &[aria-pressed='false'] {
        border-style: dashed;
        background: none;
        color: var(--ink-soft);
        text-decoration: line-through;
      }
    }
  }

  .year {
    display: grid;
    gap: var(--space-2);

    & h3 a {
      text-decoration: none;

      &:hover {
        text-decoration: underline 2px;
      }
    }

    &[hidden] {
      display: none;
    }
  }

  .further {
    display: grid;
    gap: var(--space-3);
    margin-top: var(--space-7);

    & h2 {
      font-size: var(--text-lg);
    }

    & ul {
      display: grid;
      gap: var(--space-2);
      padding-left: var(--space-5);
    }
  }

  @media (max-width: 56rem) {
    .split {
      grid-template-columns: 1fr;
      grid-template-areas: 'side' 'history';
    }
  }

  @media (max-width: 40rem) {
    .timeline {
      padding: var(--space-3);
    }
  }
</style>
