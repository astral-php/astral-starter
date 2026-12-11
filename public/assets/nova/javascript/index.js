import { theme } from './theme.js';
import { interactions, createInteractions, showToast } from './components.js';

export { theme, interactions, createInteractions, showToast };

export const Nova = { theme, interactions, createInteractions, showToast };

if (typeof window !== 'undefined') {
  // A02 — fusionner sans écraser les extensions déjà chargées (ex. motion CDN).
  window.Nova = Object.assign(window.Nova ?? {}, Nova);
}
