<script lang="ts">
  import ChangeList from '#lib/components/ChangeList.svelte';
  import Figures from '#lib/components/home/Figures.svelte';
  import Serious from '#lib/components/home/Serious.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { plural } from '#lib/format.ts';
  import { site } from '#lib/site.ts';

  let { data } = $props();
  const { counts } = $derived(data);
  const receipts = $derived(counts.sources.toLocaleString('en-GB'));
</script>

<Seo
  title="{site.name}: every time big tech made it worse, dated and sourced"
  description="{counts.changes} price rises, new ads, paywalls, removed features and API lockdowns at {counts.services} big services since {counts.first}, each dated, sourced and archived."
  path="/"
  alt="{plural(counts.changes, 'enshittification')} at {plural(
    counts.services,
    'service'
  )} since {counts.first}, every one dated and sourced."
/>

<header class="hero">
  <h1>Big tech gets worse after you sign up.</h1>
  <p>We kept the receipts. All {receipts} of them.</p>
</header>

{#if data.board.last}
  <Figures
    board={data.board}
    built={data.built}
    changes={counts.changes}
    services={counts.services}
    first={counts.first}
  />
{/if}

{#if data.serious.length}
  <section aria-labelledby="worst">
    <h2 id="worst">The worst lately</h2>
    <Serious changes={data.serious} />
  </section>
{/if}

<div class="lists">
  <section aria-labelledby="latest">
    <h2 id="latest">Latest</h2>
    <ChangeList changes={data.latest} />
    <a class="button" href="/latest">Every enshittification</a>
  </section>

  <section aria-labelledby="coming">
    <h2 id="coming">Coming up</h2>
    {#if data.coming.length}
      <ChangeList changes={data.coming} showStatus={false} showEffective />
      {#if data.more}
        <a class="more" href="/the-wall?status=scheduled">and {data.more} more on the way</a>
      {/if}
    {:else}
      <p>Nothing announced and not yet in force. Give it a week.</p>
    {/if}
    <a class="button" href="/random">Show me a random one</a>
  </section>
</div>

<nav class="next" aria-label="Dig in">
  <a href="/the-wall"><b>The wall</b> All {counts.services} services, worst first</a>
  <a href="/bill"><b>Your bill</b> What you pay now against 2020</a>
  {#if data.top}
    <a href="/prices">
      <b>Price league</b>
      {data.top.name} is up {Math.round(data.top.rise * 100)}% since 2020
    </a>
  {/if}
</nav>

<style>
  .hero {
    display: grid;
    gap: var(--space-3);
    margin-bottom: var(--space-6);

    & p {
      font-size: var(--text-md);
      color: var(--ink-soft);
    }
  }

  section {
    display: grid;
    align-content: start;
    gap: var(--space-4);
    margin-top: var(--space-7);
  }

  .lists {
    display: grid;
    grid-template-columns: 3fr 2fr;
    gap: 0 var(--space-7);
  }

  .more {
    font-size: var(--text-sm);
    font-weight: 600;
  }

  .next {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    gap: var(--space-4);
    margin-top: var(--space-8);

    & a {
      display: grid;
      gap: var(--space-1);
      padding: var(--space-4);
      border: var(--medium) solid var(--edge);
      background: var(--paper);
      text-decoration: none;

      &:hover b {
        text-decoration: underline 2px;
      }
    }

    & b {
      font-family: var(--font-sign);
      font-size: var(--text-lg);
      line-height: 1;
    }
  }

  @media (max-width: 56rem) {
    .lists {
      grid-template-columns: 1fr;
    }
  }
</style>
