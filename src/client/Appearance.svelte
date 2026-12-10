<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';

  type Appearance = 'system' | 'light' | 'dark';
  const storageKey = 'slopstimate:appearance';
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  let appearance = $state(readAppearance());

  function readAppearance(): Appearance {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // System appearance still works when storage is unavailable.
    }
    return 'system';
  }

  function applyAppearance() {
    const dark =
      appearance === 'system' ? systemDark.matches : appearance === 'dark';
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (themeColor)
      themeColor.content = getComputedStyle(root)
        .getPropertyValue('--background')
        .trim();
  }

  function changeAppearance(
    event: Event & { currentTarget: HTMLSelectElement },
  ) {
    appearance = event.currentTarget.value as Appearance;
    applyAppearance();
    try {
      if (appearance === 'system') localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, appearance);
    } catch {
      // The choice still applies on this page.
    }
  }

  applyAppearance();
  onMount(() => {
    systemDark.addEventListener('change', applyAppearance);
    return () => systemDark.removeEventListener('change', applyAppearance);
  });
</script>

<div class="appearance-control">
  <Icon name="moon" size={15} />
  <select
    aria-label="Appearance"
    value={appearance}
    onchange={changeAppearance}
  >
    <option value="system">Auto</option>
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
  <Icon name="chevron-down" size={15} />
</div>
