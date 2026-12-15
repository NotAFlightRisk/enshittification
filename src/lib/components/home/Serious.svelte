<script lang="ts">
  import Card from '#lib/components/Card.svelte';
  import { shortDate } from '#lib/dates.ts';
  import { levelOf, levels, type Line } from '#lib/data/types.ts';

  let { changes }: { changes: Line[] } = $props();
</script>

<ol class="serious">
  {#each changes as change (change.path)}
    <li>
      <Card
        {change}
        tag={levels[levelOf(change.severity)].name}
        note="{change.serviceName}, {shortDate(change.date)}"
      />
    </li>
  {/each}
</ol>

<style>
  .serious {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
    gap: var(--space-3) var(--space-5);
    padding: 0;
    list-style: none;
  }
</style>
