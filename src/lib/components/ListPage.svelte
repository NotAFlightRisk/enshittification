<script lang="ts">
  import type { Snippet } from 'svelte';
  import ChangeList from '#lib/components/ChangeList.svelte';
  import Crumbs from '#lib/components/Crumbs.svelte';
  import Seo, { type Crumb } from '#lib/components/Seo.svelte';
  import { formatDate, shortMonth } from '#lib/dates.ts';
  import { groupBy } from '#lib/group.ts';
  import type { Line } from '#lib/data/types.ts';

  let {
    heading,
    title,
    description,
    lede,
    path,
    crumbs,
    changes,
    by = 'year',
    noindex = false,
    children
  }: {
    heading: string;
    title: string;
    description: string;
    lede?: string;
    path: string;
    crumbs: Crumb[];
    changes: Line[];
    by?: 'year' | 'month';
    noindex?: boolean;
    children?: Snippet;
  } = $props();

  const size = $derived(by === 'year' ? 4 : 7);
  const groups = $derived([...groupBy(changes, ({ date }) => date.slice(0, size))]);
  const label = (key: string) =>
    key.length === 4 && by === 'month' ? `Sometime in ${key}` : formatDate(key);
</script>

<Seo {title} {description} {path} {crumbs} {noindex} />

<header class="page-head">
  <Crumbs {crumbs} />
  <h1>{heading}</h1>
  <p>{lede ?? description}</p>
  {@render children?.()}
</header>

{#if groups.length > 3}
  <nav class="jump" aria-label="Jump to">
    {#each groups as [key] (key)}
      <a href="#g{key}">{key.length === 4 ? key : shortMonth(key)}</a>
    {/each}
  </nav>
{/if}

{#each groups as [key, list] (key)}
  <section class="group" id="g{key}" aria-labelledby="h{key}">
    <h2 id="h{key}">{label(key)} <small>{list.length}</small></h2>
    <ChangeList changes={list} />
  </section>
{/each}

<style>
  .jump {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin-bottom: var(--space-6);
    font-family: var(--font-sign);
    font-size: var(--text-md);
    font-weight: 700;

    & a {
      text-decoration: none;

      &:hover {
        text-decoration: underline 2px;
      }
    }
  }

  .group {
    scroll-margin-top: var(--space-4);

    & + .group {
      margin-top: var(--space-6);
    }
  }

  h2 {
    position: sticky;
    top: 0;
    z-index: 1;
    padding-block: var(--space-2);
    background: var(--ground);
    font-size: var(--text-lg);

    & small {
      margin-left: var(--space-2);
      font-family: var(--font-body);
      font-size: var(--text-sm);
      font-weight: 400;
      color: var(--ink-soft);
    }
  }
</style>
