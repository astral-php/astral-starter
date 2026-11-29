/**
 * Nova — config starter (minimal).
 * Premium × green + fond page blanc (canvas pale).
 */
window.NovaConfig = {
  univers: 'premium',
  theme: 'green',
  mode: 'light',
  canvas: 'pale',
  storageKey: 'astral-nova-mode',
  source: 'local',
  version: '1.5.0-dev',
  assets: {
    cdn: {
      css: 'https://cdn.jsdelivr.net/gh/astral-php/astral-nova-css@1.2.0/dist/nova.min.css',
      icons: 'https://cdn.jsdelivr.net/gh/astral-php/astral-nova-icons@1.0.0/dist/nova-icons.css',
      js: 'https://cdn.jsdelivr.net/gh/astral-php/astral-nova-css@1.2.0/dist/nova.iife.min.js',
    },
    local: {
      css: '/assets/nova/nova.css',
      icons: '/assets/nova/nova-icons.css',
      js: '/assets/nova/nova.iife.min.js',
    },
  },
};
