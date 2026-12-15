<script lang="ts">
  import { levels } from '#lib/data/types.ts';
  import { yearsBetween } from '#lib/strip.ts';
  import { sorts, start, type Shown, type Sort } from '#lib/wall.ts';
  import Row from './Row.svelte';

  let {
    shown,
    sort,
    to,
    open = $bindable()
  }: { shown: Shown[]; sort: Sort; to: number; open: string[] } = $props();

  const years = $derived(yearsBetween(start, to));
  const sorted = (key: Sort) =>
    sort !== key ? undefined : key === 'az' ? 'ascending' : 'descending';

  function flip(id: string) {
    open = open.includes(id) ? open.filter((other) => other !== id) : [...open, id];
  }
</script>

<div class="frame">
  <table style:--years={years.length}>
    <caption class="visually-hidden">Services sorted by {sorts[sort]}</caption>
    <thead>
      <tr>
        <th scope="col" class="service" aria-sort={sorted('az')}>Service</th>
        <th scope="col" class="num total" aria-sort={sorted('most')}>Changes</th>
        {#each ['danger', 'warning'] as const as level (level)}
          <th scope="col" class="level" title={levels[level].name}>
            <span class="swatch" data-level={level}></span>
            <span class="visually-hidden">{levels[level].name}</span>
          </th>
        {/each}
        <th scope="col" class="last" aria-sort={sorted('latest')}>Latest</th>
        <th scope="col" class="num early">
          <span aria-hidden="true">&lt;'{String(start).slice(2)}</span>
          <span class="visually-hidden">Before {start}</span>
        </th>
        <th scope="col" class="timeline">
          <span class="visually-hidden">Timeline, {start} to {to}</span>
          <ol class="ticks" aria-hidden="true">
            {#each years as year (year)}
              <li><b>{year}</b><b>'{String(year).slice(2)}</b></li>
            {/each}
          </ol>
        </th>
      </tr>
    </thead>
    <tbody>
      {#each shown as item (item.row.id)}
        <Row
          {item}
          from={start}
          {to}
          opened={open.includes(item.row.id)}
          flip={() => flip(item.row.id)}
        />
      {/each}
    </tbody>
  </table>
</div>

<style>
  .frame {
    container: wall / inline-size;
    border: var(--medium) solid var(--edge);
    background: var(--paper);
  }

  table {
    table-layout: fixed;
    font-size: var(--text-sm);
    line-height: 1.3;

    & :global(:is(th, td)) {
      padding: var(--space-2);
      vertical-align: middle;
    }

    & :global(.num) {
      text-align: right;
    }

    & :global(.level) {
      text-align: center;
    }

    & :global(.timeline) {
      padding-inline: var(--space-2) var(--space-3);
    }
  }

  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    border-bottom: 0;
    background: var(--paper);
    box-shadow: inset 0 calc(-1 * var(--thick)) 0 var(--ink);
    font-size: var(--text-base);
    line-height: 1.1;
    white-space: nowrap;
  }

  .service {
    width: 12rem;
  }

  .total {
    width: 4.5rem;
  }

  .level {
    width: 2.75rem;

    & .swatch {
      display: inline-block;
      width: 0.9rem;
      height: 0.9rem;
      vertical-align: -0.1em;
    }
  }

  .last {
    width: 6.5rem;
    white-space: nowrap;
  }

  .early {
    width: 3rem;
  }

  .ticks {
    display: grid;
    grid-template-columns: repeat(var(--years), minmax(0, 1fr));
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);

    & li {
      padding-left: var(--space-1);
      border-left: var(--thin) solid var(--line);
      white-space: nowrap;
    }

    & b + b {
      display: none;
    }
  }

  @container wall (width < 50rem) {
    .ticks b {
      display: none;

      & + b {
        display: inline;
      }
    }
  }

  @container wall (width < 44rem) {
    .frame :global(.last) {
      width: 0;
      padding-inline: 0;
      overflow: hidden;
      white-space: nowrap;
    }
  }

  @container wall (width < 32rem) {
    .frame :global(.total) {
      width: 0;
      padding-inline: 0;
      overflow: hidden;
      white-space: nowrap;
    }

    .ticks {
      font-size: var(--text-xs);
    }

    table :global(:is(th, td)) {
      padding-inline: var(--space-1);
    }

    .service {
      width: 7.75rem;
    }

    .level {
      width: 2.25rem;
    }

    .early {
      width: 2.25rem;
    }

    .ticks li:nth-child(even) {
      border-left-color: transparent;

      & b {
        visibility: hidden;
      }
    }
  }
</style>
