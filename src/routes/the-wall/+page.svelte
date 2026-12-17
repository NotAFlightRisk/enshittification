<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import Crumbs from '#lib/components/Crumbs.svelte';
  import Legend from '#lib/components/Legend.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Chips from '#lib/components/wall/Chips.svelte';
  import Facets from '#lib/components/wall/Facets.svelte';
  import Table from '#lib/components/wall/Table.svelte';
  import Toolbar from '#lib/components/wall/Toolbar.svelte';
  import { yearOf } from '#lib/dates.ts';
  import { plural } from '#lib/format.ts';
  import { setQuery } from '#lib/url.ts';
  import {
    blank,
    facets,
    knownOf,
    narrow,
    order,
    ownersOf,
    read,
    tally,
    write,
    yearsOf,
    type Facet,
    type Picked,
    type Sort
  } from '#lib/wall.ts';

  let { data } = $props();

  let picked = $state<Picked>(blank());
  let text = $state('');
  let sort = $state<Sort>('worst');
  let open = $state<string[]>([]);
  let ready = $state(false);
  let folded = $state(true);

  const { counts } = $derived(data);
  const owners = $derived(ownersOf(data.rows));
  const years = $derived(yearsOf(data.rows));
  const known = $derived(knownOf(data.rows));
  const narrowed = $derived(narrow(data.rows, picked, text, data.today));
  const shown = $derived(order(narrowed, sort));
  const tallies = $derived(tally(data.rows, picked, text));
  const total = $derived(shown.reduce((sum, { changes }) => sum + changes.length, 0));
  const active = $derived(facets.reduce((sum, facet) => sum + picked[facet].length, 0));
  const filtered = $derived(active > 0 || text.trim() !== '');

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'The wall', path: '/the-wall' }
  ];
  const description = $derived(
    `All ${plural(counts.changes, 'change')} at ${plural(counts.services, 'service')} since ${counts.first}, a row per service with the worst at the top.`
  );

  function toggle(facet: Facet, value: string) {
    const list = picked[facet];
    picked[facet] = list.includes(value)
      ? list.filter((other) => other !== value)
      : [...list, value];
  }

  function clear() {
    picked = blank();
    text = '';
  }

  afterNavigate(({ type, shallow }) => {
    if (type === 'goto' && shallow) return;
    if (type !== 'enter' || location.search)
      ({ picked, text, sort, open } = read(location.search, known));
    ready = true;
  });

  const search = $derived(write({ picked, text, sort, open }));

  $effect(() => {
    if (ready && search !== location.search) setQuery(search);
  });
</script>

<Seo title="The wall: every service and every change" {description} path="/the-wall" {crumbs} />

<header class="page-head">
  <Crumbs {crumbs} />
  <h1>The wall</h1>
  <p>Every change at every service since {counts.first}. Nobody asked for any of them.</p>
</header>

<div class="wall">
  <div class="bar">
    <Toolbar bind:text bind:sort />
  </div>

  <aside class="rail" aria-label="Filters">
    <a class="visually-hidden" href="#results">Skip to results</a>
    <button
      class="button toggle"
      type="button"
      aria-expanded={!folded}
      aria-controls="facets"
      onclick={() => (folded = !folded)}
    >
      Filters{#if active}<b>{active}</b>{/if}
    </button>
    <div id="facets" class="panel" class:folded>
      <Facets {picked} counts={tallies} {years} {owners} {toggle} />
    </div>
  </aside>

  <section class="results" id="results" aria-label="Services">
    <div class="status">
      <p aria-live="polite">{plural(shown.length, 'service')}, {plural(total, 'change')}</p>
      <Legend />
    </div>
    {#if filtered}
      <Chips {picked} {text} {owners} {toggle} {clear} />
    {/if}
    {#if shown.length}
      <Table {shown} {sort} to={yearOf(data.today)} bind:open />
    {:else}
      <div class="none">
        <p>Nothing matches. A first for big tech.</p>
        <button class="button" type="button" onclick={clear}>Clear the filters</button>
      </div>
    {/if}
  </section>
</div>

<style>
  .wall {
    display: grid;
    grid-template-columns: 13rem minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    grid-template-areas: 'rail bar' 'rail results';
    align-items: start;
    gap: var(--space-4) var(--space-5);
  }

  .bar {
    grid-area: bar;
  }

  .rail {
    grid-area: rail;
    position: sticky;
    top: 0;
    max-height: 100dvh;
    overflow-y: auto;
    padding: var(--space-1) var(--space-1) var(--space-4) 0;
  }

  .toggle {
    display: none;

    & b {
      min-width: 1.5em;
      padding-inline: var(--space-1);
      background: var(--edge);
      color: var(--caution);
      text-align: center;
    }
  }

  .results {
    grid-area: results;
    display: grid;
    gap: var(--space-3);
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2) var(--space-5);

    & > p {
      font-family: var(--font-sign);
      font-size: var(--text-md);
      font-weight: 700;
    }
  }

  .none {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-5);
    border: var(--medium) solid var(--edge);
    background: var(--paper);
    font-size: var(--text-md);
  }

  @media (max-width: 60rem) {
    .wall {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'bar' 'rail' 'results';
    }

    .rail {
      position: static;
      max-height: none;
      overflow: visible;
      padding: 0;
    }

    .toggle {
      display: inline-flex;
    }

    .panel {
      margin-top: var(--space-3);
      padding: var(--space-4);
      border: var(--medium) solid var(--edge);
      background: var(--paper);

      &.folded {
        display: none;
      }
    }
  }
</style>
