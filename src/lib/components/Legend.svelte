<script lang="ts">
  import { levels } from '#lib/data/types.ts';
</script>

<ul class="key" aria-label="Key">
  <li title={levels.brutal.means}><span class="mark" data-level="brutal"></span>Brutal</li>
  <li title={levels.shitty.means}><span class="mark" data-level="shitty"></span>Shitty</li>
  <li title={levels.annoying.means}><span class="tick"></span>Annoying</li>
  <li><span class="mark hollow"></span>Reversed or only tested</li>
  <li><span class="mark ahead"></span>Not in force yet</li>
</ul>

<style>
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-5);
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .mark {
    width: 0.8rem;
    height: 0.8rem;
    border: var(--medium) solid var(--edge);
    background: var(--level);
  }

  .tick {
    width: 3px;
    height: 1rem;
    background: var(--ink-soft);
  }

  .hollow,
  .ahead {
    border-color: var(--ink-soft);
    background: var(--paper);
  }

  .ahead {
    border-style: dashed;
  }
</style>
