<script lang="ts">
  import { percent } from '#lib/format.ts';

  let { rise, inflation, scale }: { rise: number; inflation?: number; scale: number } = $props();

  const width = (value: number) => `${Math.max(0, Math.min(1, value / scale)) * 100}%`;
  const kept = $derived(Math.min(rise, inflation ?? rise));
</script>

<span
  class="bar"
  class:unknown={inflation === undefined}
  title={inflation === undefined ? undefined : `Inflation ${percent(inflation)}`}
>
  <span class="kept" style:width={width(kept)}></span>
  <span class="beyond" style:width={width(rise - kept)}></span>
  {#if inflation !== undefined}
    <span class="line" style:left={width(inflation)}></span>
    <span class="visually-hidden">Inflation {percent(inflation)}</span>
  {/if}
</span>

<style>
  .bar {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 8rem;
    height: 0.9rem;
  }

  .kept {
    background: var(--line);
  }

  .beyond {
    background: var(--danger);
  }

  .unknown .kept {
    background: none;
    box-shadow: inset 0 0 0 var(--thin) var(--ink-soft);
  }

  .line {
    position: absolute;
    inset-block: -0.2rem;
    width: var(--medium);
    background: var(--ink);
  }
</style>
