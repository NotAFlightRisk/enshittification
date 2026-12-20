<script lang="ts">
  import { verdict, whole, type Totals } from '#lib/bill.ts';

  let { sums, year, currency }: { sums: Totals; year: number; currency: string } = $props();

  const headline = $derived(verdict(sums.rise, currency, year));
</script>

<a class="bill-dock" href="#result">
  {#if sums.known.length}
    <b>{headline.figure}</b>
    <span>{headline.words}</span>
    {#if Math.round(sums.beyond) > 0}
      <small><i>{whole(sums.beyond, currency)}</i> beyond inflation</small>
    {/if}
  {:else}
    <b>{whole(sums.all, currency)}</b>
    <span>a year</span>
  {/if}
</a>

<style>
  .bill-dock {
    display: none;
  }

  @media (max-width: 60rem) {
    :global(body:has(.bill-dock)) {
      padding-bottom: 5.5rem;
    }

    .bill-dock {
      position: fixed;
      inset: auto 0 0;
      z-index: 5;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 var(--space-2);
      padding: var(--space-2) var(--pad) calc(var(--space-3) + env(safe-area-inset-bottom));
      border-top: var(--band) solid var(--caution);
      background: var(--edge);
      color: var(--blank);
      text-decoration: none;

      & b {
        font-family: var(--font-sign);
        font-size: var(--text-xl);
        line-height: 1;
      }

      & span {
        font-family: var(--font-sign);
        font-size: var(--text-md);
        font-weight: 700;
      }

      & small {
        flex-basis: 100%;
        font-size: var(--text-sm);
      }

      & i {
        padding: 0 var(--space-1);
        background: var(--danger);
        font-style: normal;
        font-weight: 700;
      }
    }
  }
</style>
