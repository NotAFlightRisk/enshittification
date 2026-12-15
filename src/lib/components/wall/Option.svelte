<script lang="ts">
  import Pictogram from '#lib/components/Pictogram.svelte';
  import type { Category } from '#lib/data/types.ts';
  import type { Facet } from '#lib/wall.ts';

  let {
    facet,
    id,
    name,
    count,
    checked,
    share,
    onchange
  }: {
    facet: Facet;
    id: string;
    name: string;
    count: number;
    checked: boolean;
    share?: number;
    onchange: () => void;
  } = $props();
</script>

<label class="option" class:empty={!count}>
  <input type="checkbox" {checked} {onchange} />
  {#if facet === 'kind'}
    <Pictogram kind={id as Category} />
  {:else if facet === 'level'}
    <span class={id === 'annoying' ? 'tick' : 'swatch'} data-level={id}></span>
  {/if}
  <span class="name">{name}</span>
  {#if share !== undefined}
    <span class="bar"><i style:width="{share * 100}%"></i></span>
  {/if}
  <span class="count">{count}</span>
</label>

<style>
  .option {
    --sign-size: 1.25rem;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 2rem;
    border-bottom: var(--thin) solid var(--line);
    font-size: var(--text-sm);
    line-height: 1.2;
    cursor: pointer;

    &:hover .name {
      text-decoration: underline;
    }

    &:has(input:checked) {
      font-weight: 700;
    }

    &.empty .name {
      color: var(--ink-soft);
    }
  }

  input {
    flex: none;
    width: 1rem;
    height: 1rem;
    margin: 0;
  }

  .swatch {
    width: 1rem;
    height: 1rem;
  }

  .tick {
    width: 3px;
    height: 1rem;
    margin-inline: calc(0.5rem - 1.5px);
    background: var(--ink-soft);
  }

  .name {
    flex: 1;
  }

  .bar {
    flex: 3;
    height: 0.6rem;

    & i {
      display: block;
      height: 100%;
      background: var(--ink);
    }
  }

  .name:has(+ .bar) {
    flex: none;
    width: 5rem;
  }

  .count {
    min-width: 2ch;
    color: var(--ink-soft);
    text-align: right;
  }
</style>
