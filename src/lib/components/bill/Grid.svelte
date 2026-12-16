<script lang="ts">
  import Logo from '#lib/components/Logo.svelte';
  import { money, perBilling } from '#lib/format.ts';
  import { planVariant } from '#lib/prices.ts';
  import { perShort, type Row } from '#lib/bill.ts';

  let {
    groups,
    picked,
    onpick
  }: {
    groups: { name: string; rows: Row[] }[];
    picked: ReadonlySet<string>;
    onpick: (key: string) => void;
  } = $props();
</script>

{#each groups as group, index (group.name)}
  <section aria-labelledby="group-{index}">
    <h2 id="group-{index}">{group.name}</h2>
    <ul>
      {#each group.rows as row (row.id)}
        <li>
          <a class="service" id="service-{row.id}" href="/{row.id}">
            <Logo logo={row.logo} name={row.name} />{row.name}
          </a>
          <div class="cells" role="group" aria-labelledby="service-{row.id}">
            {#each row.plans as plan (plan.key)}
              <label class="cell">
                <input
                  type="checkbox"
                  checked={picked.has(plan.key)}
                  onchange={() => onpick(plan.key)}
                />
                <span>{planVariant(plan)}</span>
                <span class="price">
                  {money(plan.now, plan.currency)}<small aria-hidden="true">
                    /{perShort[plan.billing]}
                  </small><span class="visually-hidden">{perBilling[plan.billing]}</span>
                </span>
              </label>
            {/each}
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/each}

<style>
  h2 {
    padding: var(--space-2) var(--space-4);
    border-bottom: var(--medium) solid var(--edge);
    background: var(--ground);
    font-size: var(--text-md);

    section + section & {
      border-top: var(--medium) solid var(--edge);
    }
  }

  ul {
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    grid-template-columns: 9.5rem minmax(0, 1fr);
    overflow: clip;
    border-bottom: var(--thin) solid var(--line);

    &:last-child {
      border-bottom: 0;
    }
  }

  .service {
    align-self: center;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    font-family: var(--font-sign);
    font-size: var(--text-md);
    font-weight: 700;
    line-height: 1.05;
    text-decoration: none;

    &:hover {
      text-decoration: underline 2px;
    }

    &:focus-visible {
      outline-offset: -5px;
    }
  }

  .cells {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
    margin-right: -1px;
    border-left: var(--thin) solid var(--line);
  }

  .cell {
    --tick-size: 1.375rem;
    display: grid;
    grid-template-columns: var(--tick-size) minmax(0, 1fr);
    align-content: center;
    align-items: center;
    column-gap: var(--space-2);
    margin-bottom: -1px;
    padding: var(--space-2) var(--space-3);
    border-right: var(--thin) solid var(--line);
    border-bottom: var(--thin) solid var(--line);
    font-size: var(--text-sm);
    line-height: 1.25;
    cursor: pointer;

    &:hover {
      background: var(--highlight);
    }

    &:has(:checked) {
      --ink: var(--edge);
      --ink-soft: var(--edge-soft);
      background: var(--caution);
      color: var(--ink);
      font-weight: 600;
    }
  }

  input {
    grid-row: span 2;
    appearance: none;
    display: grid;
    place-content: center;
    width: var(--tick-size);
    height: var(--tick-size);
    margin: 0;
    border: var(--medium) solid var(--ink);
    border-radius: 3px;
    background: var(--paper);
    cursor: pointer;

    &::before {
      content: '';
      width: 0.8rem;
      height: 0.8rem;
      clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0, 43% 62%);
      background: var(--caution);
      scale: 0;
    }

    &:checked {
      background: var(--edge);

      &::before {
        scale: 1;
      }
    }
  }

  .price {
    color: var(--ink-soft);
    font-weight: 400;

    & small {
      font-size: var(--text-xs);
    }
  }

  @media (max-width: 40rem) {
    li {
      grid-template-columns: minmax(0, 1fr);
    }

    .service {
      padding-bottom: var(--space-1);
    }

    .cells {
      grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
      border-top: var(--thin) solid var(--line);
      border-left: 0;
    }
  }
</style>
