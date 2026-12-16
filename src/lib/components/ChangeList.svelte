<script lang="ts">
  import Logo from '#lib/components/Logo.svelte';
  import Pictogram from '#lib/components/Pictogram.svelte';
  import { shortDate } from '#lib/dates.ts';
  import { categories, isSerious, levelOf, levels, statuses, type Line } from '#lib/data/types.ts';

  let {
    changes,
    showService = true,
    showStatus = true,
    showEffective = false,
    hidden = new Set()
  }: {
    changes: Line[];
    showService?: boolean;
    showStatus?: boolean;
    showEffective?: boolean;
    hidden?: Set<string>;
  } = $props();

  const named = ({ title, serviceName }: Line) => !showService || title.startsWith(serviceName);
</script>

<ol class="changes">
  {#each changes as change (change.path)}
    {@const when = showEffective ? (change.effective ?? change.date) : change.date}
    {@const level = levels[levelOf(change.severity)].name}
    {@const serious = isSerious(change)}
    <li
      class:loud={serious}
      data-level={levelOf(change.severity)}
      hidden={hidden.has(change.category)}
    >
      <Pictogram kind={change.category} severity={change.severity} status={change.status} />
      <span class="visually-hidden">
        {categories[change.category]}{serious ? '' : `, ${level}`}
      </span>
      <time datetime={when}>{shortDate(when)}</time>
      <a href={change.path}>
        {#if showService}<Logo src={change.logo} name={change.serviceName} />{/if}
        <span class="what">
          {#if !named(change)}<b>{change.serviceName}</b>{/if}
          <span>{change.title}</span>
        </span>
      </a>
      <p class="tags">
        {#if serious}<em>{level}</em>{/if}
        {#if showStatus && change.status !== 'in-force'}
          <span class:reversed={change.status === 'reversed'}>{statuses[change.status]}</span>
        {/if}
      </p>
    </li>
  {/each}
</ol>

<style>
  .changes {
    padding: 0;
    list-style: none;
    border-top: var(--medium) solid var(--ink);
  }

  li {
    --sign-size: 1.5rem;
    display: grid;
    grid-template-columns: var(--sign-size) 6.5rem minmax(0, 1fr) auto;
    align-items: baseline;
    gap: var(--space-1) var(--space-3);
    padding-block: var(--space-2);
    border-bottom: var(--thin) solid var(--line);

    & > :global(svg) {
      align-self: start;
    }

    &[hidden] {
      display: none;
    }
  }

  time {
    font-size: var(--text-sm);
    color: var(--ink-soft);
    white-space: nowrap;
  }

  a {
    display: flex;
    align-items: start;
    gap: var(--space-2);
    line-height: 1.35;
    text-decoration: none;

    & > :global(.logo) {
      margin-top: calc((1lh - 1.25em) / 2);
    }

    &:hover .what > span {
      text-decoration: underline;
    }
  }

  .what {
    align-self: baseline;
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--space-2);
  }

  b {
    font-weight: 700;
  }

  .loud .what > span {
    font-weight: 600;
  }

  .tags {
    display: flex;
    gap: var(--space-2);
    font-family: var(--font-sign);
    font-size: var(--text-sm);
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    white-space: nowrap;

    & em,
    & span {
      padding: 0 var(--space-2);
    }

    & em {
      background: var(--level);
      color: var(--on-level);
      font-style: normal;
    }

    & span {
      border: var(--thin) solid var(--ink-soft);
      color: var(--ink-soft);

      &.reversed {
        border-color: var(--good);
        color: var(--good);
      }
    }
  }

  @media (max-width: 40rem) {
    li {
      grid-template-columns: var(--sign-size) minmax(0, 1fr) auto;

      & > :global(svg) {
        grid-row: span 2;
      }
    }

    time {
      grid-column: 2;
    }

    a {
      grid-column: 2 / -1;
    }

    .tags {
      grid-row: 1;
      grid-column: 3;
    }
  }
</style>
