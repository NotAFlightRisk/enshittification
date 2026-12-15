<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Group, Hit } from '#lib/search.ts';

  let {
    id,
    label,
    placeholder = '',
    query = $bindable(''),
    groups,
    row,
    onpick,
    onsubmit,
    onfocus
  }: {
    id: string;
    label: string;
    placeholder?: string;
    query?: string;
    groups: Group[];
    row: Snippet<[Hit]>;
    onpick: (hit: Hit) => void;
    onsubmit: (query: string) => void;
    onfocus?: () => void;
  } = $props();

  let open = $state(false);
  let active = $state(-1);
  const flat = $derived(groups.flatMap(({ options }) => options));
  const shown = $derived(open && flat.length > 0);
  const current = $derived(flat[active] ? active : -1);
  const optionId = (index: number) => `${id}-option-${index}`;

  function move(step: number) {
    open = true;
    if (!flat.length) return;
    active =
      current < 0 && step < 0 ? flat.length - 1 : (current + step + flat.length) % flat.length;
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
  }

  function pick(hit: Hit) {
    open = false;
    active = -1;
    onpick(hit);
  }

  /** Arrow keys walk the options, Enter takes one, Escape closes and then clears */
  function keydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (shown && current >= 0) pick(flat[current]);
      else onsubmit(query);
    } else if (event.key === 'Escape') {
      if (shown) open = false;
      else query = '';
      active = -1;
    }
  }

  function leave(event: FocusEvent & { currentTarget: HTMLElement }) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) open = false;
  }
</script>

<div class="combo" onfocusout={leave}>
  <label for={id}>{label}</label>
  <input
    {id}
    type="search"
    role="combobox"
    autocomplete="off"
    spellcheck="false"
    aria-autocomplete="list"
    aria-expanded={shown}
    aria-controls="{id}-list"
    aria-activedescendant={shown && current >= 0 ? optionId(current) : undefined}
    {placeholder}
    bind:value={query}
    oninput={() => {
      open = true;
      active = 0;
    }}
    onfocus={() => {
      open = true;
      onfocus?.();
    }}
    onkeydown={keydown}
  />
  <div class="list" id="{id}-list" role="listbox" aria-label={label} hidden={!shown}>
    {#each groups as group (group.name)}
      <div role="group" aria-labelledby="{id}-{group.name}">
        <p class="head" id="{id}-{group.name}">
          <span>{group.name}</span>
          {#if group.total > group.options.length}<span>{group.total}</span>{/if}
        </p>
        {#each group.options as hit (hit.id)}
          {@const index = flat.indexOf(hit)}
          <div
            class="option"
            role="option"
            tabindex="-1"
            id={optionId(index)}
            aria-selected={index === current}
            onpointerdown={(event) => event.preventDefault()}
            onpointermove={() => (active = index)}
            onclick={() => pick(hit)}
            onkeydown={keydown}
          >
            {@render row(hit)}
          </div>
        {/each}
      </div>
    {/each}
  </div>
  <p class="visually-hidden" aria-live="polite">
    {open && query.trim() ? `${flat.length} ${flat.length === 1 ? 'match' : 'matches'}` : ''}
  </p>
</div>

<style>
  .combo {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
  }

  label {
    display: grid;
    place-items: center;
    padding-inline: var(--space-3);
    background: var(--edge);
    color: var(--caution);
    font-family: var(--font-sign);
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  input {
    min-width: 0;
    height: 2.5rem;
    padding-inline: var(--space-3);
    border: var(--medium) solid var(--edge);
    border-left: 0;
    border-radius: 0;
    background: var(--paper);
    color: var(--ink);
    font: inherit;

    &::placeholder {
      color: var(--ink-soft);
    }

    &::-webkit-search-cancel-button {
      filter: grayscale(1) brightness(0.4);
    }

    &:focus-visible {
      outline: var(--thick) solid var(--caution);
      outline-offset: 0;
    }
  }

  .list {
    position: absolute;
    inset: 100% 0 auto;
    z-index: 20;
    width: max(100%, min(30rem, 100vw - 2 * var(--pad)));
    max-height: min(32rem, 70vh);
    overflow-y: auto;
    border: var(--medium) solid var(--edge);
    background: var(--paper);
    box-shadow: 6px 6px 0 var(--edge);

    &[hidden] {
      display: none;
    }
  }

  .head {
    display: flex;
    justify-content: space-between;
    padding: var(--space-1) var(--space-3);
    background: var(--ground);
    font-family: var(--font-sign);
    font-size: var(--text-sm);
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .option {
    padding: var(--space-2) var(--space-3);
    border-top: var(--thin) solid var(--line);
    cursor: pointer;

    &[aria-selected='true'] {
      background: light-dark(#fff3c4, #3a3320);
      box-shadow: inset var(--thick) 0 0 var(--caution);
    }
  }
</style>
