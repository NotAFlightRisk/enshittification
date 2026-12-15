<script lang="ts">
  import { shortDate, yearFraction } from '#lib/dates.ts';
  import { yearsBetween } from '#lib/strip.ts';
  import { isHollow, levelOf, levels, statuses, type Line } from '#lib/data/types.ts';

  let {
    changes,
    from,
    to,
    axis = false,
    tabbable = true
  }: { changes: Line[]; from: number; to: number; axis?: boolean; tabbable?: boolean } = $props();

  const span = $derived(to + 1 - from);
  const shown = $derived(changes.filter(({ date }) => yearFraction(date) >= from));
  const at = (date: string) =>
    Math.min(99.4, Math.round(((yearFraction(date) - from) / span) * 1e4) / 100);
  const level = ({ severity, status }: Line) =>
    isHollow(status) ? statuses[status] : levels[levelOf(severity)].name;
</script>

<div class="track" class:dense={span > 12} style:--years={span}>
  <ol>
    {#each shown as change (change.path)}
      {@const position = at(change.date)}
      <li
        data-level={levelOf(change.severity)}
        class:hollow={isHollow(change.status)}
        class:ahead={change.status === 'scheduled'}
        class:late={position > 60}
        style:--at="{position}%"
      >
        <a
          href={change.path}
          tabindex={tabbable ? undefined : -1}
          aria-label="{shortDate(change.date)}, {level(change)}: {change.title}"
        >
          <span class="tip" aria-hidden="true">
            <small>{shortDate(change.date)} · {level(change)}</small>
            {change.title}
          </span>
        </a>
      </li>
    {/each}
  </ol>
  {#if axis}
    <ol class="axis" aria-hidden="true">
      {#each yearsBetween(from, to) as year (year)}
        <li><span>{year}</span><span>'{String(year).slice(2)}</span></li>
      {/each}
    </ol>
  {/if}
</div>

<style>
  .track {
    container-type: inline-size;
    --mark: var(--track-mark, 0.8rem);
    --height: var(--track-height, 1.75rem);

    & > ol:first-child {
      position: relative;
      height: var(--height);
      padding: 0;
      list-style: none;
      background:
        linear-gradient(var(--line), var(--line)) center / 100% 1px no-repeat,
        repeating-linear-gradient(
          to right,
          var(--line) 0 1px,
          transparent 1px calc(100% / var(--years))
        );
    }
  }

  li {
    position: absolute;
    top: 50%;
    left: var(--at);
    translate: -50% -50%;
  }

  a {
    position: relative;
    display: block;
    width: var(--mark);
    height: var(--mark);
    border: var(--medium) solid var(--edge);
    background: var(--level);
    transition: scale var(--quick) var(--ease);

    &:hover,
    &:focus-visible {
      z-index: 2;
      scale: 1.3;
    }

    [data-level='annoying'] & {
      width: 3px;
      height: calc(var(--mark) * 1.3);
      border: 0;
      background: var(--ink-soft);
    }

    :is(.hollow, .ahead) & {
      width: var(--mark);
      height: var(--mark);
      border: var(--medium) solid var(--ink-soft);
      background: var(--paper);
    }

    .ahead & {
      border-style: dashed;
    }
  }

  .tip {
    display: none;
    position: absolute;
    bottom: calc(100% + var(--space-2));
    left: 0;
    width: max-content;
    max-width: min(20rem, 70vw);
    padding: var(--space-2) var(--space-3);
    background: var(--ink);
    color: var(--ground);
    font-size: var(--text-sm);
    line-height: 1.35;
    text-align: left;
    pointer-events: none;

    & small {
      display: block;
      font-weight: 700;
    }

    .late & {
      left: auto;
      right: 0;
    }

    a:hover &,
    a:focus-visible & {
      display: block;
      scale: calc(1 / 1.3);
      transform-origin: bottom left;
    }

    .late a:hover &,
    .late a:focus-visible & {
      transform-origin: bottom right;
    }
  }

  .axis {
    display: grid;
    grid-template-columns: repeat(var(--years), minmax(0, 1fr));
    padding: 0;
    list-style: none;
    font-family: var(--font-sign);
    font-weight: 700;

    & li {
      position: static;
      translate: none;
      overflow: hidden;
      padding-left: var(--space-1);
      border-left: var(--thin) solid var(--line);
    }

    & span + span {
      display: none;
    }
  }

  @container (max-width: 40rem) {
    .axis span {
      display: none;

      & + span {
        display: inline;
      }
    }

    .dense .axis li {
      overflow: visible;

      &:nth-child(even) span {
        display: none;
      }
    }
  }

  @media (pointer: coarse) {
    a {
      pointer-events: none;
    }

    .tip {
      display: none !important;
    }
  }
</style>
