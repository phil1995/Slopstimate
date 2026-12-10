<script lang="ts">
  import { onMount } from 'svelte';

  const particleCount = 44;
  let burst = $state<HTMLDivElement>();
  let visible = $state(true);

  onMount(() => {
    if (!burst || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      visible = false;
      return;
    }

    const animations = Array.from(burst.children, (particle) => {
      const direction = Math.random() * 2 - 1;
      const rise = 16 + Math.random() * 19;
      const spin = 280 + Math.random() * 360;
      return particle.animate(
        [
          {
            transform: 'translate(0, 0) rotate(0deg)',
            easing: 'ease-out',
            opacity: 1,
          },
          {
            transform: `translate(${direction * 30}vw, -${rise}vh) rotate(${direction * spin}deg)`,
            offset: 0.32,
            easing: 'ease-in',
            opacity: 1,
          },
          {
            transform: `translate(${direction * 52}vw, 48vh) rotate(${direction * spin * 2}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 1350 + Math.random() * 500,
          delay: Math.random() * 90,
          easing: 'linear',
        },
      );
    });

    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => (visible = false));
    return () => animations.forEach((animation) => animation.cancel());
  });
</script>

{#if visible}
  <div class="confetti" bind:this={burst} aria-hidden="true">
    {#each Array(particleCount) as _}
      <span></span>
    {/each}
  </div>
{/if}

<style>
  .confetti {
    position: fixed;
    inset: 0;
    z-index: 20;
    overflow: hidden;
    pointer-events: none;
  }

  span {
    position: absolute;
    top: 52%;
    left: 50%;
    width: 7px;
    height: 11px;
    border-radius: 2px;
    background: var(--purple);
    opacity: 0;
  }

  span:nth-child(4n + 2) {
    background: #e7a74f;
    width: 6px;
  }

  span:nth-child(4n + 3) {
    background: #46b89e;
    height: 7px;
    border-radius: 50%;
  }

  span:nth-child(4n + 4) {
    background: #e175a8;
    height: 8px;
  }

  @media (prefers-reduced-motion: reduce) {
    .confetti {
      display: none;
    }
  }
</style>
