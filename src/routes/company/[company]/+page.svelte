<script lang="ts">
  import ListPage from '#lib/components/ListPage.svelte';

  let { data } = $props();
</script>

<ListPage
  heading={data.company.name}
  title={data.title}
  description={data.description}
  lede={data.lede}
  path="/company/{data.company.id}"
  crumbs={[
    { name: 'Home', path: '/' },
    { name: data.company.name, path: `/company/${data.company.id}` }
  ]}
  changes={data.changes}
  noindex={!data.indexed}
>
  <ul class="services">
    {#each data.services as service (service.service)}
      <li><a href="/{service.service}">{service.name}</a></li>
    {/each}
  </ul>
  <p class="links">
    <a href={data.company.url} rel="external">{data.company.name}'s own site</a>
    {#if data.company.wikipedia}<a href={data.company.wikipedia} rel="external">Wikipedia</a>{/if}
  </p>
</ListPage>

<style>
  .services {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
    font-weight: 600;

    & a {
      display: block;
      padding: var(--space-1) var(--space-3);
      border: var(--medium) solid var(--edge);
      background: var(--paper);
      text-decoration: none;

      &:hover {
        background: var(--caution);
        color: var(--edge);
      }
    }
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    font-size: var(--text-sm);
  }
</style>
