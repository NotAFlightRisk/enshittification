<script lang="ts">
  import { page } from '$app/state';
  import Glyphs from '#lib/components/Glyphs.svelte';
  import Search from '#lib/components/search/Search.svelte';
  import { site } from '#lib/site.ts';
  import '../app.css';

  let { children } = $props();

  const nav = [
    { href: '/the-wall', label: 'The wall' },
    { href: '/prices', label: 'Price league' },
    { href: '/bill', label: 'Your bill' },
    { href: '/latest', label: 'Latest' },
    { href: '/about', label: 'About' }
  ];
</script>

<a class="skip" href="#main">Skip to content</a>
<Glyphs />

<header class="masthead">
  <a class="wordmark" href="/" aria-label="{site.name}, home">
    <img src="/icon.svg" alt="" width="44" height="44" />
    <span>The Enshittification Index</span>
  </a>
  <Search />
  <nav aria-label="Main">
    {#each nav as { href, label } (href)}
      <a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>
    {/each}
    <a class="github" href={site.repo} rel="external" aria-label="Source on GitHub">
      <svg viewBox="0 0 16 16" width="24" height="24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
        />
      </svg>
    </a>
  </nav>
</header>

<main id="main">
  {@render children()}
</main>

<footer class="colophon">
  <p>Every entry dated, sourced and archived. Updated whenever big tech makes something worse.</p>
  <ul>
    <li><a href="/data">Data (CC BY 4.0)</a></li>
    <li><a href="/corrections">Corrections</a></li>
    <li><a href="/about">How it's made</a></li>
    <li><a href="/feed.xml" data-sveltekit-reload>Atom feed</a></li>
    <li><a href={site.repo} rel="external">Source on GitHub</a></li>
  </ul>
</footer>

<style>
  .skip {
    position: absolute;
    left: var(--pad);
    top: -10rem;
    padding: var(--space-2) var(--space-3);
    background: var(--caution);
    color: var(--edge);

    &:focus {
      top: var(--space-3);
    }
  }

  .masthead,
  main,
  .colophon {
    width: min(100% - 2 * var(--pad), var(--page) - 2 * var(--pad));
    margin-inline: auto;
  }

  .masthead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3) var(--space-6);
    padding-block: var(--space-4);
    border-bottom: var(--medium) solid var(--ink);
  }

  .wordmark {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    font-family: var(--font-sign);
    font-size: var(--text-lg);
    font-weight: 700;
    line-height: 1;
    text-decoration: none;

    & img {
      transition: rotate var(--quick) var(--ease);
    }

    &:hover img {
      rotate: -8deg;
    }
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-5);
    font-weight: 600;

    & a {
      padding-block: var(--space-1);
      text-decoration: none;
      border-bottom: 3px solid transparent;

      &:hover {
        border-color: var(--line);
      }

      &[aria-current='page'] {
        border-color: var(--ink);
      }
    }

    & .github {
      display: flex;
      align-items: center;
    }
  }

  main {
    padding-block: var(--space-6) var(--space-8);
  }

  .colophon {
    display: grid;
    gap: var(--space-4);
    padding-block: var(--space-6);
    border-top: var(--medium) solid var(--ink);
    font-size: var(--text-sm);
    color: var(--ink-soft);

    & ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-5);
      padding: 0;
      list-style: none;
    }
  }

  @media (max-width: 40rem) {
    .masthead {
      --mark: 2.25rem;
      position: relative;
      display: grid;
      grid-template-columns: 1fr;
    }

    .wordmark {
      justify-self: start;
      font-size: var(--text-md);

      & img {
        width: var(--mark);
        height: var(--mark);
      }
    }

    nav {
      column-gap: var(--space-4);
      font-size: var(--text-sm);

      & .github {
        position: absolute;
        top: var(--space-4);
        right: 0;
        height: var(--mark);
        padding: 0;
        border: 0;
      }
    }
  }
</style>
