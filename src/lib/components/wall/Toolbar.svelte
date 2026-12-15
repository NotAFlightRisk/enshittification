<script lang="ts">
  import { sorts, type Sort } from '#lib/wall.ts';

  let { text = $bindable(), sort = $bindable() }: { text: string; sort: Sort } = $props();
</script>

<div class="toolbar">
  <label class="search">
    <span>Search</span>
    <input type="search" placeholder="Spotify, Google, lyrics" bind:value={text} />
  </label>
  <fieldset class="sort">
    <legend>Sort</legend>
    {#each Object.entries(sorts) as [key, label] (key)}
      <label>
        <input type="radio" name="sort" value={key} bind:group={sort} />
        <span>{label}</span>
      </label>
    {/each}
  </fieldset>
</div>

<style>
  .toolbar {
    --control-height: 2.5rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-5);
  }

  .search,
  .sort {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-family: var(--font-sign);
    font-size: var(--text-md);
    font-weight: 700;
  }

  .search {
    flex: 1 1 18rem;

    & input {
      flex: 1;
      min-width: 0;
      height: var(--control-height);
      padding: 0 var(--space-3);
      border: var(--medium) solid var(--edge);
      border-radius: 0;
      background: var(--paper);
      font-family: var(--font-body);
      font-size: var(--text-base);
      font-weight: 400;
    }
  }

  .sort {
    margin: 0;
    padding: 0;
    border: 0;

    & legend {
      float: left;
      margin-right: var(--space-2);
    }

    & label {
      position: relative;
    }

    & label + label {
      margin-left: calc(-1 * var(--medium));
    }

    & input {
      position: absolute;
      opacity: 0;
    }

    & span {
      display: grid;
      place-items: center;
      height: var(--control-height);
      padding: 0 var(--space-3);
      border: var(--medium) solid var(--edge);
      background: var(--paper);
      cursor: pointer;
    }

    & input:checked + span {
      background: var(--caution);
      color: var(--edge);
    }

    & input:focus-visible + span {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
  }
</style>
