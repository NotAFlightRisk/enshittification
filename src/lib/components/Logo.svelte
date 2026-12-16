<script lang="ts">
  let { src, name }: { src?: string; name: string } = $props();
</script>

<span class={['logo', { blank: !src }]} style:--logo={src && `url(${src})`} aria-hidden="true">
  {#if !src}{name.charAt(0)}{/if}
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

  .blank {
    border: var(--medium) solid;
    border-radius: 3px;
    background: none;
    font-family: var(--font-sign);
    font-weight: 700;
    line-height: 1;
  }
</style>
