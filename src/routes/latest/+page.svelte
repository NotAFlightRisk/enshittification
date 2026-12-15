<script lang="ts">
  import ListPage from '#lib/components/ListPage.svelte';

  let { data } = $props();
</script>

<ListPage
  heading="Latest"
  title="The latest anti-user changes at big tech services, newest first"
  description="All {data.changes
    .length} changes in the index, newest first, including the ones announced and not in force yet."
  lede="{data.changes.length} so far. Someone, somewhere, is working on the next one."
  path="/latest"
  crumbs={[
    { name: 'Home', path: '/' },
    { name: 'Latest', path: '/latest' }
  ]}
  changes={data.changes}
>
  <a class="button rss" href="/feed.xml" data-sveltekit-reload>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="5" cy="19" r="2.5" />
      <path d="M4 11.5a8.5 8.5 0 0 1 8.5 8.5M4 4a16 16 0 0 1 16 16" />
    </svg>
    RSS
  </a>
</ListPage>

<style>
  .rss {
    grid-area: 1 / 2 / span 2;
    align-self: center;
    justify-self: end;
    gap: var(--space-1);
    padding: var(--space-1) var(--space-3);
    font-size: var(--text-base);

    & svg {
      width: 1em;
      height: 1em;
      fill: none;
      stroke: currentColor;
      stroke-width: 3;
      stroke-linecap: round;
    }

    & circle {
      fill: currentColor;
      stroke: none;
    }

    @media (max-width: 40rem) {
      grid-area: auto;
      justify-self: start;
    }
  }
</style>
