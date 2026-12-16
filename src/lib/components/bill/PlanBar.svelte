<script lang="ts">
  import Logo from '#lib/components/Logo.svelte';
  import { planVariant } from '#lib/prices.ts';
  import { cash, type Part, type Plan } from '#lib/bill.ts';

  let { plan, part, year, scale }: { plan: Plan; part: Part; year: number; scale: number } =
    $props();

  const over = $derived(Math.round(part.over * 100) > 0);
  const price = (amount: number) => cash(amount, plan.currency);
  const width = (amount: number) => `${(amount / scale) * 100}%`;
  const versus = $derived(`${price(part.over)} ${over ? 'beyond' : 'under'} inflation`);
  const label = $derived(`${price(part.old)} in ${year}, ${price(part.now)} now, ${versus}`);
</script>

<li>
  <p class="name">
    <Logo logo={plan.logo} name={plan.serviceName} />
    <a href="/{plan.serviceId}">{plan.serviceName}</a>
    {planVariant(plan)}
  </p>
  <b class="now">{price(part.now)}</b>
  <div class="bar" role="img" aria-label={label}>
    <span class="old" style:width={width(part.base)}></span>
    {#if part.inflation}<span class="inflation" style:width={width(part.inflation)}></span>{/if}
    {#if part.beyond}<span class="beyond" style:width={width(part.beyond)}></span>{/if}
    {#if part.gap}<span class="gap" style:width={width(part.gap)}></span>{/if}
  </div>
  <p class="detail" aria-hidden="true">
    {price(part.old)} in {year},
    {#if over}
      <b>+{price(part.over)}</b> beyond inflation
    {:else}
      <span>{versus}</span>
    {/if}
  </p>
</li>

<style>
  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: var(--space-1) var(--space-3);
    padding-block: var(--space-2) var(--space-3);
    border-bottom: var(--thin) solid var(--line);
  }

  .name {
    font-size: var(--text-sm);
    line-height: 1.25;

    & a {
      font-weight: 700;
      text-decoration: none;

      &:hover {
        text-decoration: underline 2px;
      }
    }
  }

  .now {
    font-size: var(--text-sm);
  }

  .bar {
    grid-column: 1 / -1;
    display: flex;
    height: 0.875rem;

    & span {
      flex: none;
    }

    & .old {
      min-width: 2px;
      background: var(--fill-old);
    }

    & .inflation {
      background: var(--fill-inflation);
      box-shadow: inset 0 0 0 1px var(--fill-old);
    }

    & .beyond {
      background: var(--fill-beyond);
    }

    & .gap {
      border: var(--thin) dashed var(--fill-old);
      border-left: 0;
    }
  }

  .detail {
    grid-column: 1 / -1;
    font-size: var(--text-xs);
    color: var(--ink-soft);

    & b {
      padding: 0 var(--space-1);
      background: var(--danger);
      color: var(--on-danger);
    }

    & span {
      color: var(--ink);
    }
  }
</style>
