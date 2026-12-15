<script lang="ts">
  import { facets, labelOf, type Facet, type Picked } from '#lib/wall.ts';

  let {
    picked,
    text,
    owners,
    toggle,
    clear
  }: {
    picked: Picked;
    text: string;
    owners: Map<string, string>;
    toggle: (facet: Facet, value: string) => void;
    clear: () => void;
  } = $props();

  const chips = $derived(
    facets.flatMap((facet) =>
      picked[facet].map((value) => ({ facet, value, label: labelOf(facet, value, owners) }))
    )
  );
</script>

<ul class="chips" aria-label="Filters on">
  {#each chips as { facet, value, label } (facet + value)}
    <li>
      <button type="button" onclick={() => toggle(facet, value)}>
        <span class="visually-hidden">Remove</span>
        {label}
        <span aria-hidden="true">×</span>
      </button>
    </li>
  {/each}
  {#if text.trim()}
    <li><span class="query">"{text.trim()}"</span></li>
  {/if}
  <li><button type="button" class="clear" onclick={clear}>Clear all</button></li>
</ul>

<style>
  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
    font-weight: 600;
  }

  button,
  .query {
    display: block;
    padding: var(--space-1) var(--space-2);
    border: var(--medium) solid var(--edge);
    background: var(--paper);
  }

  button {
    cursor: pointer;

    &:hover {
      background: var(--caution);
      color: var(--edge);
    }
  }

  .query {
    border-style: dashed;
  }

  .clear {
    border-color: transparent;
    background: none;
    text-decoration: underline;

    &:hover {
      background: none;
      color: inherit;
      text-decoration-thickness: 2px;
    }
  }
</style>
