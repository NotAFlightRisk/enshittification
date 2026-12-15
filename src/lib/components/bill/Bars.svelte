<script lang="ts">
  import { bar, type Plan } from '#lib/bill.ts';
  import PlanBar from './PlanBar.svelte';

  let { plans, year }: { plans: Plan[]; year: number } = $props();

  const parts = $derived(plans.map((plan) => ({ plan, part: bar(plan, year) })));
  const scale = $derived(Math.max(1, ...parts.map(({ part }) => part.top)));
</script>

<div class="bars">
  <ul class="key" aria-hidden="true">
    <li><i class="old"></i>{year}</li>
    <li><i class="inflation"></i>Inflation</li>
    <li><i class="beyond"></i>Beyond inflation</li>
  </ul>
  <ol>
    {#each parts as { plan, part } (plan.key)}
      <PlanBar {plan} {part} {year} {scale} />
    {/each}
  </ol>
</div>

<style>
  .bars {
    --fill-old: var(--ink-soft);
    --fill-inflation: repeating-linear-gradient(-45deg, var(--ink-soft) 0 1.5px, transparent 0 5px);
    --fill-beyond: var(--danger);
    display: grid;
    gap: var(--space-4);
  }

  .key {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-4);
    padding: 0;
    list-style: none;
    font-size: var(--text-xs);
    color: var(--ink-soft);

    & li {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    & i {
      width: 1.25rem;
      height: 0.75rem;

      &.old {
        background: var(--fill-old);
      }

      &.inflation {
        background: var(--fill-inflation);
        box-shadow: inset 0 0 0 1px var(--fill-old);
      }

      &.beyond {
        background: var(--fill-beyond);
      }
    }
  }

  ol {
    padding: 0;
    list-style: none;
    border-top: var(--medium) solid var(--ink);
  }
</style>
