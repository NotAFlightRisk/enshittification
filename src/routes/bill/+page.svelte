<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity';
  import { afterNavigate } from '$app/navigation';
  import Crumbs from '#lib/components/Crumbs.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Controls from '#lib/components/bill/Controls.svelte';
  import Dock from '#lib/components/bill/Dock.svelte';
  import Grid from '#lib/components/bill/Grid.svelte';
  import Result from '#lib/components/bill/Result.svelte';
  import { fromQuery, sections, startYear, toQuery, totals, usualYear } from '#lib/bill.ts';
  import { currencies, type Region } from '#lib/data/types.ts';
  import { setQuery } from '#lib/url.ts';

  let { data } = $props();
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Your bill', path: '/bill' }
  ];
  const description = $derived(
    `What ${data.plans.length} subscription plans in the US and UK cost a year now against ` +
      `any year since ${data.years[0]}, and how much of each rise is beyond inflation.`
  );

  let region = $state<Region>('US');
  let year = $state(usualYear);
  let search = $state('');
  const picked = new SvelteSet<string>();

  const plans = $derived(data.plans.filter((plan) => plan.region === region));
  const chosen = $derived(plans.filter(({ key }) => picked.has(key)));
  const groups = $derived(sections(plans, year, search));
  const sums = $derived(totals(chosen, year));
  const currency = $derived(currencies[region]);

  const remember = () => setQuery(toQuery({ region, year, plans: chosen.map(({ key }) => key) }));

  function pick(key: string) {
    if (picked.has(key)) picked.delete(key);
    else picked.add(key);
    remember();
  }

  afterNavigate(({ type, shallow }) => {
    if (type === 'goto' && shallow) return;
    const asked = fromQuery(location.search, data.plans, data.years);
    region = asked.region ?? 'US';
    year = asked.year ?? startYear(data.years);
    picked.clear();
    for (const key of asked.plans ?? []) picked.add(key);
  });
</script>

<Seo
  title="What your subscriptions cost now against any year since 2010"
  {description}
  path="/bill"
  {crumbs}
  alt="Your bill: tick your subscriptions and see what they cost now against any year since 2010."
/>

<header class="page-head">
  <Crumbs {crumbs} />
  <h1>Your bill</h1>
  <p>Tick what you pay for. Pick a year to feel bad about.</p>
</header>

<div class="bill">
  <form class="pick" aria-label="Your plans" onsubmit={(event) => event.preventDefault()}>
    <Controls bind:region bind:year bind:search years={data.years} onchange={remember} />
    {#if groups.length}
      <Grid {groups} {picked} onpick={pick} />
    {:else}
      <p class="none">Nobody's charging for "{search}". Yet.</p>
    {/if}
  </form>
  <Result {chosen} {sums} {year} {currency} cpiTo={data.cpiTo[region]} />
  {#if chosen.length}
    <Dock {sums} {year} {currency} />
  {/if}
</div>

<style>
  .bill {
    --rail: 23rem;
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--rail);
    align-items: start;
    gap: var(--space-6);
  }

  .pick {
    min-width: 0;
    border: var(--medium) solid var(--edge);
    background: var(--paper);
  }

  .none {
    padding: var(--space-5) var(--space-4);
    color: var(--ink-soft);
  }

  @media (max-width: 60rem) {
    .bill {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
