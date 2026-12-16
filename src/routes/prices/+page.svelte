<script lang="ts">
  import Crumbs from '#lib/components/Crumbs.svelte';
  import Logo from '#lib/components/Logo.svelte';
  import RiseBar from '#lib/components/prices/RiseBar.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { formatDate, shortDate } from '#lib/dates.ts';
  import { money, perBilling, percent } from '#lib/format.ts';
  import type { LeagueRow as Row } from '#lib/prices.ts';

  let { data } = $props();
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Price league', path: '/prices' }
  ];
  const [top] = $derived(data.ranked);
  const description = $derived(
    top
      ? `${top.serviceName} ${top.variant} (${top.region}) is up ${percent(top.rise)} since January 2020, against ${percent(top.inflation ?? 0)} inflation. Every subscription plan still on sale since 2020, ranked like for like.`
      : 'Every subscription plan still on sale since January 2020, ranked by how much it has gone up, like for like.'
  );
  const scale = (rows: Row[]) => Math.max(...rows.map(({ rise }) => rise), 0.5);
  const beyond = ({ rise, inflation }: Row) => inflation !== undefined && rise > inflation;
</script>

<Seo
  title="Which subscriptions have gone up most since 2020"
  {description}
  path="/prices"
  {crumbs}
  alt="The price league: subscription plans ranked by their rise since January 2020, with inflation alongside."
/>

<header class="page-head">
  <Crumbs {crumbs} />
  <h1>Which subscriptions have gone up most since 2020</h1>
  <p>Same plan, same country, January 2020 against today. Inflation explains some of it.</p>
</header>

{#snippet table(rows: Row[], id: string, label: string, ranked: boolean)}
  {@const max = scale(rows)}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="scroller" role="region" aria-labelledby={id} tabindex="0">
    <table class="league">
      <caption {id} class="visually-hidden">{label}</caption>
      <thead>
        <tr>
          {#if ranked}<th scope="col" class="rank">#</th>{/if}
          <th scope="col">Plan</th>
          <th scope="col">{ranked ? 'Jan 2020' : 'At launch'}</th>
          <th scope="col">Now</th>
          <th scope="col">Rise</th>
          <th scope="col" class="chart">
            <span class="key"><i class="kept"></i>Inflation <i class="beyond"></i>Beyond it</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {#each rows as row, index (row.key)}
          <tr>
            {#if ranked}<td class="rank">{index + 1}</td>{/if}
            <th scope="row" class="plan">
              <Logo src={row.logo} name={row.serviceName} />
              <a href="/{row.service}/price-history">{row.serviceName}</a>
              {#if row.variant !== row.serviceName}{row.variant}{/if}
              <span>{row.region}, {perBilling[row.billing]}</span>
            </th>
            <td>
              {money(row.from, row.currency)}{#if !ranked}<span>, {shortDate(row.since)}</span>{/if}
            </td>
            <td>{money(row.now, row.currency)}</td>
            <td class="rise" class:beyond={beyond(row)}>
              {percent(row.rise)}
              {#if row.inflation !== undefined}<small>
                  Inflation {percent(row.inflation)}
                </small>{/if}
            </td>
            <td class="chart"><RiseBar rise={row.rise} inflation={row.inflation} scale={max} /></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/snippet}

{#if data.ranked.length}
  {@render table(data.ranked, 'ranked', 'Plans ranked by their rise since January 2020', true)}
{:else}
  <p class="empty">
    No plans with a full price history back to 2020 yet. They're being sourced one rise at a time.
  </p>
{/if}

{#if data.newer.length}
  <section aria-labelledby="newer">
    <h2 id="newer">Launched since</h2>
    <p>Too new to rank against 2020, so here's their rise since launch.</p>
    {@render table(
      data.newer,
      'newer-table',
      'Plans launched since January 2020, by their rise since launch',
      false
    )}
  </section>
{/if}

<p class="note">
  Prices are as each company lists them: US before sales tax, UK including VAT. Inflation is the US
  CPI-U from the Bureau of Labor Statistics and the UK CPI from the ONS, to {formatDate(
    data.cpiTo
  )}. A renamed plan only counts as the same one when a source says so. Want your own total?
  <a href="/bill">Work out your bill</a>.
</p>

<style>
  .scroller {
    margin-bottom: var(--space-7);
  }

  table {
    & tbody th {
      font-weight: 400;

      & a {
        font-weight: 700;
        text-decoration: none;

        &:hover {
          text-decoration: underline 2px;
        }
      }

      & span {
        display: block;
        font-size: var(--text-sm);
        color: var(--ink-soft);
      }
    }

    & td span {
      color: var(--ink-soft);
    }
  }

  .rank {
    color: var(--ink-soft);
  }

  .plan {
    --logo-size: 1.25rem;
    padding-left: calc(var(--logo-size) + var(--space-3));

    & :global(.logo) {
      margin-inline: calc(-1 * var(--logo-size) - var(--space-3)) var(--space-3);
    }
  }

  thead th {
    white-space: nowrap;
  }

  .rise {
    font-size: var(--text-md);
    font-weight: 800;

    &.beyond {
      color: light-dark(var(--danger), #ff6b5a);
    }

    & small {
      display: none;
      font-size: var(--text-xs);
      font-weight: 400;
      color: var(--ink-soft);
    }
  }

  .chart {
    width: 28%;
  }

  .key {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-family: var(--font-body);
    font-size: var(--text-xs);
    font-weight: 400;
    white-space: nowrap;

    & i {
      width: 0.8rem;
      height: 0.8rem;

      &.kept {
        background: var(--line);
      }

      &.beyond {
        margin-left: var(--space-2);
        background: var(--danger);
      }
    }
  }

  section {
    display: grid;
    gap: var(--space-3);
  }

  .note,
  .empty {
    max-width: var(--measure);
    font-size: var(--text-sm);
    color: var(--ink-soft);
  }

  @media (max-width: 40rem) {
    table {
      font-size: var(--text-sm);
    }

    .rank,
    .chart {
      display: none;
    }

    .rise small {
      display: block;
    }
  }
</style>
