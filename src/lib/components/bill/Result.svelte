<script lang="ts">
  import Logo from '#lib/components/Logo.svelte';
  import { formatDate } from '#lib/dates.ts';
  import { planVariant } from '#lib/prices.ts';
  import { cash, verdict, whole, yearly, type Plan, type Totals } from '#lib/bill.ts';
  import Bars from './Bars.svelte';

  let {
    chosen,
    sums,
    year,
    currency,
    cpiTo
  }: { chosen: Plan[]; sums: Totals; year: number; currency: string; cpiTo: string } = $props();

  const beyond = $derived(Math.round(sums.beyond));
  const headline = $derived(verdict(sums.rise, currency, year));
</script>

<aside class="result" id="result" aria-labelledby="result-head">
  <h2 id="result-head">The damage</h2>
  <div class="sum" aria-live="polite" aria-atomic="true">
    {#if !chosen.length}
      <p class="empty">Nothing ticked. Lucky you.</p>
    {:else if sums.known.length}
      <p class="headline">
        <b>{headline.figure}</b>
        <span>{headline.words}</span>
      </p>
      <p class={['beyond', { under: beyond <= 0 }]}>
        {#if beyond > 0}
          <b>{whole(beyond, currency)}</b> of it beyond inflation
        {:else if beyond < 0}
          <b>{whole(beyond, currency)}</b> under inflation. Someone slipped up.
        {:else}
          Bang on inflation. Suspicious.
        {/if}
      </p>
      <p class="span">{whole(sums.then, currency)} in {year}, {whole(sums.now, currency)} now</p>
    {:else}
      <p class="headline">
        <b>{whole(sums.all, currency)}</b>
        <span>a year, none of it around in January {year}</span>
      </p>
    {/if}
  </div>
  {#if sums.known.length}
    <Bars plans={sums.known} {year} />
  {/if}
  {#if sums.fresh.length}
    <section class="fresh" aria-labelledby="fresh-head">
      <h3 id="fresh-head">Not out yet in January {year}</h3>
      <ul>
        {#each sums.fresh as plan (plan.key)}
          <li>
            <span>
              <Logo logo={plan.logo} name={plan.serviceName} />
              <a href="/{plan.serviceId}">{plan.serviceName}</a>
              {planVariant(plan)}
            </span>
            <span>{cash(yearly(plan, plan.now), currency)}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
  {#if sums.fresh.length && sums.known.length}
    <p class="all"><span>All in, now</span> <b>{cash(sums.all, currency)} a year</b></p>
  {/if}
  <p class="note">
    Compared with prices on 1 January {year}. US prices exclude sales tax, UK prices include VAT.
    Monthly plans count 12 times. Inflation to {formatDate(cpiTo)}.
  </p>
</aside>

<style>
  .result {
    position: sticky;
    top: var(--space-4);
    display: grid;
    gap: var(--space-4);
    max-height: calc(100dvh - 2 * var(--space-4));
    overflow-y: auto;
    padding: var(--space-4) var(--space-5) var(--space-5);
    border: var(--medium) solid var(--edge);
    border-top-width: var(--band);
    background: var(--paper);
    scroll-margin-top: var(--space-4);
  }

  h2 {
    font-size: var(--text-md);
  }

  .sum {
    display: grid;
    gap: var(--space-3);
  }

  .empty {
    font-family: var(--font-sign);
    font-size: var(--text-lg);
    font-weight: 700;
    line-height: 1.05;
    color: var(--ink-soft);
  }

  .headline {
    display: grid;
    gap: var(--space-1);
    font-family: var(--font-sign);
    font-weight: 700;

    & b {
      font-size: clamp(3.5rem, 6vw, 5rem);
      line-height: 0.85;
    }

    & span {
      font-size: var(--text-md);
      line-height: 1.1;
    }
  }

  .beyond {
    & b {
      padding: 0 var(--space-1);
      background: var(--danger);
      color: var(--on-danger);
    }

    &.under b {
      background: var(--ground);
      color: var(--ink);
    }
  }

  .span {
    font-size: var(--text-sm);
    color: var(--ink-soft);
  }

  .fresh {
    display: grid;
    gap: var(--space-1);
    font-size: var(--text-sm);

    & h3 {
      font-size: var(--text-md);
    }

    & ul {
      padding: 0;
      list-style: none;
    }

    & li {
      display: flex;
      justify-content: space-between;
      gap: var(--space-4);
      padding-block: var(--space-1);
      border-bottom: var(--thin) solid var(--line);
    }

    & a {
      font-weight: 700;
      text-decoration: none;

      &:hover {
        text-decoration: underline 2px;
      }
    }
  }

  .all {
    display: flex;
    justify-content: space-between;
    padding-top: var(--space-2);
    border-top: var(--medium) solid var(--ink);
  }

  .note {
    font-size: var(--text-xs);
    color: var(--ink-soft);
  }

  @media (max-width: 60rem) {
    .result {
      position: static;
      max-height: none;
      overflow: visible;
    }
  }
</style>
