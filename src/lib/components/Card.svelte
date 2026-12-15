<script lang="ts">
  import Pictogram from '#lib/components/Pictogram.svelte';
  import { levelOf, type Line } from '#lib/data/types.ts';

  let {
    change,
    tag,
    note,
    big = false
  }: { change: Line; tag: string; note: string; big?: boolean } = $props();
</script>

<a class="card" class:big href={change.path} data-level={levelOf(change.severity)}>
  <Pictogram kind={change.category} severity={change.severity} />
  <span><em>{tag}</em> {note}</span>
  <b>{change.title}</b>
</a>

<style>
  .card {
    --sign-size: 2.25rem;
    display: grid;
    grid-template-columns: var(--sign-size) minmax(0, 1fr);
    gap: var(--space-1) var(--space-3);
    height: 100%;
    padding: var(--space-3) var(--space-4);
    border-left: var(--band) solid var(--level);
    background: var(--paper);
    text-decoration: none;

    & > :global(svg) {
      grid-row: span 2;
    }

    &:hover b {
      text-decoration: underline 2px;
    }

    &.big {
      --sign-size: 3rem;
      gap: var(--space-1) var(--space-4);
      padding: var(--space-4) var(--space-5);

      & b {
        font-size: var(--text-xl);
        line-height: 1.05;
      }

      &:hover b {
        text-decoration-thickness: 3px;
      }
    }
  }

  span {
    font-size: var(--text-sm);
    color: var(--ink-soft);
  }

  em {
    margin-right: var(--space-2);
    color: var(--ink);
    font-family: var(--font-sign);
    font-style: normal;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  b {
    font-family: var(--font-sign);
    font-size: var(--text-md);
    line-height: 1.15;
  }

  @media (max-width: 40rem) {
    .big {
      --sign-size: 2rem;
      padding: var(--space-3) var(--space-4);

      & b {
        font-size: var(--text-lg);
      }
    }
  }
</style>
