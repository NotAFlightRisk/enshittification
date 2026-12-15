<script lang="ts">
  import { regions } from '#lib/bill.ts';
  import type { Region } from '#lib/data/types.ts';

  let {
    region = $bindable(),
    year = $bindable(),
    search = $bindable(),
    years,
    onchange
  }: {
    region: Region;
    year: number;
    search: string;
    years: number[];
    onchange: () => void;
  } = $props();
</script>

<div class="controls">
  <fieldset>
    <legend>Region</legend>
    <div class="switch">
      {#each regions as option (option)}
        <label>
          <input type="radio" name="region" value={option} bind:group={region} {onchange} />
          <span>{option}</span>
        </label>
      {/each}
    </div>
  </fieldset>
  <label class="field">
    <span>Compare with</span>
    <select bind:value={year} {onchange}>
      {#each years as option (option)}
        <option value={option}>{option}</option>
      {/each}
    </select>
  </label>
  <label class="field search">
    <span>Filter</span>
    <input type="search" bind:value={search} placeholder="Netflix, Premium" autocomplete="off" />
  </label>
</div>

<style>
  .controls {
    --control-height: 2.5rem;
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-3) var(--space-5);
    padding: var(--space-3) var(--space-4) var(--space-4);
    border-bottom: var(--medium) solid var(--edge);
  }

  legend,
  .field > span {
    padding: 0;
    font-family: var(--font-sign);
    font-weight: 700;
    line-height: 1.6;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }

  .switch {
    display: flex;

    & label {
      position: relative;
    }

    & input {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    & span {
      display: grid;
      place-items: center;
      min-width: 3.5rem;
      height: var(--control-height);
      border: var(--medium) solid var(--ink);
      font-weight: 700;
    }

    & label + label span {
      border-left: 0;
    }

    & label:has(:checked) span {
      background: var(--ink);
      color: var(--paper);
    }

    & label:has(:focus-visible) span {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
  }

  .field {
    display: grid;

    & select,
    & input {
      height: var(--control-height);
      padding: 0 var(--space-2);
      border: var(--medium) solid var(--ink);
      border-radius: 0;
      background: var(--paper);
    }
  }

  .search {
    flex: 1 1 12rem;
  }
</style>
