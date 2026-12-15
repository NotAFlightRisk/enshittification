<script lang="ts">
  import ListPage from '#lib/components/ListPage.svelte';

  let { data } = $props();
</script>

<ListPage
  heading="Latest"
  title="The latest anti-user changes at big tech services, newest first"
  description="All {data.changes
    .length} changes in the index, newest first, including the ones announced and not in force yet."
  lede="{data.changes.length} so far. Another one is usually along within the week."
  path="/latest"
  crumbs={[
    { name: 'Home', path: '/' },
    { name: 'Latest', path: '/latest' }
  ]}
  changes={data.changes}
>
  <p><a href="/feed.xml">Get them in a feed reader</a></p>
</ListPage>
