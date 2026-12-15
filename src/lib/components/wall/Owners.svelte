<script lang="ts">
  import Option from './Option.svelte';

  let {
    owners,
    picked,
    counts,
    toggle
  }: {
    owners: Map<string, string>;
    picked: string[];
    counts: Map<string, number>;
    toggle: (id: string) => void;
  } = $props();

  let find = $state('');

  const countOf = (id: string) => counts.get(id) ?? 0;
  const shown = $derived(
    [...owners]
      .filter(
        ([id, name]) =>
          picked.includes(id) || name.toLowerCase().includes(find.trim().toLowerCase())
      )
      .toSorted(([a, first], [b, second]) => countOf(b) - countOf(a) || first.localeCompare(second))
  );
</script>

<fieldset>
  <legend>Owner</legend>
  <label class="find">
    <span class="visually-hidden">Find an owner</span>
    <input type="search" placeholder="Filter {owners.size} owners" bind:value={find} />
  </label>
  <div class="list">
    {#each shown as [id, name] (id)}
      <Option
        facet="owner"
        {id}
        {name}
        count={countOf(id)}
        checked={picked.includes(id)}
        onchange={() => toggle(id)}
      />
    {:else}
      <p>No such owner. Yet.</p>
    {/each}
  </div>
</fieldset>

<style>
  .find input {
    width: 100%;
    margin-block: var(--space-2);
    padding: var(--space-1) var(--space-2);
    border: var(--medium) solid var(--edge);
    border-radius: 0;
    background: var(--paper);
    font-size: var(--text-sm);
  }

  .list {
    max-height: 17rem;
    overflow-y: auto;
    border-bottom: var(--medium) solid var(--ink);
  }

  p {
    padding-block: var(--space-2);
    font-size: var(--text-sm);
    color: var(--ink-soft);
  }
</style>
