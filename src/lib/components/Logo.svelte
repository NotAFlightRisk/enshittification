<script lang="ts">
  import type { Logo } from '#lib/data/types.ts';

  let { logo, name }: { logo?: Logo; name: string } = $props();
</script>

<span
  class={['logo', { blank: !logo, brand: logo?.colour }]}
  style:--logo={logo && `url(${logo.src})`}
  style:--brand={logo?.colour}
  aria-hidden="true"
>
  {#if !logo}{name.charAt(0)}{/if}
</span>

<style>
  .logo {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: var(--logo-size, 1.25em);
    height: var(--logo-size, 1.25em);
    background: currentColor;
    mask: var(--logo) center / contain no-repeat;
    vertical-align: middle;
    forced-color-adjust: none;
  }

  .brand {
    @supports (
      background: light-dark(oklch(from red min(l, 0.57) c h), oklch(from red max(l, 0.72) c h))
    ) {
      background: light-dark(
        oklch(from var(--brand) min(l, 0.57) c h),
        oklch(from var(--brand) max(l, 0.72) c h)
      );
    }
  }

  .blank {
    border: var(--medium) solid;
    border-radius: 3px;
    background: none;
    font-family: var(--font-sign);
    font-weight: 700;
    line-height: 1;
  }

  @media (forced-colors: active) {
    .logo:not(.blank) {
      background: CanvasText;
    }
  }
</style>
