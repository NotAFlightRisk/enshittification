<script lang="ts">
  import { browser } from '$app/env';
  import ChangeList from '#lib/components/ChangeList.svelte';
  import Logo from '#lib/components/Logo.svelte';
  import Track from '#lib/components/Track.svelte';
  import { shortDate } from '#lib/dates.ts';
  import { layered, type Shown } from '#lib/wall.ts';

  let {
    item,
    from,
    to,
    opened,
    flip
  }: { item: Shown; from: number; to: number; opened: boolean; flip: () => void } = $props();

  const { row, changes, levels, early, last } = $derived(item);
  const drawer = $derived(`more-${row.id}`);

  function toggle(event: MouseEvent | KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    flip();
  }
</script>

<tr class="row" class:opened>
  <th scope="row" class="service">
    <!-- A plain link until there's JavaScript to open the row with -->
    <a
      href="/{row.id}"
      role={browser ? 'button' : undefined}
      aria-expanded={browser ? opened : undefined}
      aria-controls={opened ? drawer : undefined}
      data-sveltekit-preload-data="off"
      onclick={toggle}
      onkeydown={(event) => event.key === ' ' && toggle(event)}
    >
      <Logo logo={row.logo} name={row.name} />
      {row.name}
      <span class="owner">{row.owner}</span>
    </a>
  </th>
  <td class="num total">{changes.length}</td>
  {#each ['brutal', 'shitty'] as const as level (level)}
    <td class="num level">
      {#if levels[level]}<b data-level={level}>{levels[level]}</b>{/if}
    </td>
  {/each}
  <td class="last"><time datetime={last}>{shortDate(last)}</time></td>
  <td class="num early">{early || ''}</td>
  <td class="timeline"><Track changes={layered(changes)} {from} {to} tabbable={false} /></td>
</tr>
{#if opened}
  <tr class="more" id={drawer}>
    <td colspan="7">
      <ChangeList {changes} showService={false} />
      <p>
        <a href="/{row.id}">{row.name} in full</a>
        <a href="/company/{row.company}">Everything from {row.owner}</a>
      </p>
    </td>
  </tr>
{/if}

<style>
  .row {
    position: relative;

    &:hover,
    &.opened {
      background: var(--ground);
    }

    &.opened .service {
      box-shadow: inset var(--thick) 0 0 var(--caution);
    }

    &:has(:global(.timeline a:is(:hover, :focus-visible))) {
      z-index: 3;
    }
  }

  .service a {
    display: grid;
    grid-template-columns: 1rem auto minmax(0, 1fr);
    align-items: center;
    column-gap: var(--space-2);
    font-weight: 700;
    line-height: 1.2;
    text-align: left;
    text-decoration: none;

    &::before {
      content: '+';
      grid-row: span 2;
      color: var(--ink-soft);
    }

    & :global(.logo) {
      grid-row: span 2;
    }

    &::after {
      content: '';
      position: absolute;
      inset: 0;
    }

    .opened &::before {
      content: '−';
    }
  }

  .owner {
    grid-column: 3;
    font-size: var(--text-xs);
    font-weight: 400;
    color: var(--ink-soft);
  }

  @container wall (width < 32rem) {
    .service a {
      grid-template-columns: 1rem minmax(0, 1fr);

      & :global(.logo) {
        display: none;
      }
    }

    .owner {
      grid-column: 2;
    }
  }

  .level b {
    display: inline-block;
    min-width: 1.5rem;
    padding: 0 var(--space-1);
    background: var(--level);
    color: var(--on-level);
    font-family: var(--font-sign);
    font-size: var(--text-base);
    text-align: center;
  }

  .total,
  .early,
  .last {
    color: var(--ink-soft);
  }

  .more td {
    padding: var(--space-2) var(--space-4) var(--space-4);
    border-bottom: var(--medium) solid var(--edge);
    background: var(--ground);
    box-shadow: inset var(--thick) 0 0 var(--caution);
  }

  p {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-5);
    padding-top: var(--space-3);
    font-weight: 600;
  }
</style>
