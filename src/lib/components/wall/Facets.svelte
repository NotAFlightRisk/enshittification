<script lang="ts">
  import { categories, statuses } from '#lib/data/types.ts';
  import { labelOf, type Facet, type Picked } from '#lib/wall.ts';
  import Option from './Option.svelte';
  import Owners from './Owners.svelte';

  let {
    picked,
    counts,
    years,
    owners,
    toggle
  }: {
    picked: Picked;
    counts: Record<Facet, Map<string, number>>;
    years: string[];
    owners: Map<string, string>;
    toggle: (facet: Facet, value: string) => void;
  } = $props();

  const countOf = (facet: Facet, id: string) => counts[facet].get(id) ?? 0;
  const busiest = $derived(Math.max(1, ...years.map((year) => countOf('year', year))));
  const groups = $derived([
    { facet: 'kind', legend: 'Kind', ids: Object.keys(categories) },
    { facet: 'level', legend: 'Level', ids: ['danger', 'warning', 'caution'] },
    { facet: 'status', legend: 'Status', ids: Object.keys(statuses) },
    { facet: 'year', legend: 'Year', ids: years }
  ] satisfies { facet: Facet; legend: string; ids: string[] }[]);
</script>

<div class="facets">
  {#each groups as { facet, legend, ids } (facet)}
    <fieldset>
      <legend>{legend}</legend>
      {#each ids as id (id)}
        <Option
          {facet}
          {id}
          name={labelOf(facet, id, owners)}
          count={countOf(facet, id)}
          checked={picked[facet].includes(id)}
          share={facet === 'year' ? countOf(facet, id) / busiest : undefined}
          onchange={() => toggle(facet, id)}
        />
      {/each}
    </fieldset>
  {/each}
  <Owners
    {owners}
    picked={picked.owner}
    counts={counts.owner}
    toggle={(id) => toggle('owner', id)}
  />
</div>

<style>
  .facets {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    gap: var(--space-5) var(--space-6);

    & :global(fieldset) {
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }

    & :global(legend) {
      width: 100%;
      padding-bottom: var(--space-1);
      border-bottom: var(--medium) solid var(--ink);
      font-family: var(--font-sign);
      font-size: var(--text-md);
      font-weight: 700;
      line-height: 1.1;
    }
  }
</style>
