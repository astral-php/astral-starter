const THEMES = new Set([
  'white', 'blue', 'maroon-light', 'red', 'indigo', 'orange', 'green',
  'mineral', 'cobalt-steel', 'ocean',
  'nebula', 'aurora', 'supernova',
]);
const UNIVERS_CANONICAL = new Set([
  'editorial-dark',
  'swiss-minimal-light',
  'saas-tech-modern',
  'warm-atelier-light',
  'dev',
  'premium',
  'family',
  'atelier-black',
  'commerce-editorial',
  'industrial-precision',
  'coastal-living',
  'apple-design',
  'fluent-2',
  'material-3',
]);
const UNIVERS_ALIASES = {
  'swiss-light': 'swiss-minimal-light',
  tech: 'saas-tech-modern',
  'saas-atelier-light': 'warm-atelier-light',
  /** Direction docs / site framework (ex. astral-php.dev) */
  'astral-dev': 'dev',
  /** Parchment storybook (Family brief) */
  'storybook-parchment': 'family',
  /** Studio minimal gold / noir */
  'atelier-noir': 'atelier-black',
  /** Métier 1.7 */
  commerce: 'commerce-editorial',
  industrial: 'industrial-precision',
  coastal: 'coastal-living',
  /** Plateforme 1.8 */
  apple: 'apple-design',
  fluent: 'fluent-2',
  fluent2: 'fluent-2',
  material: 'material-3',
  material3: 'material-3',
  m3: 'material-3',
};
const MODES = new Set(['light', 'dark', 'system']);
const CANVAS = new Set(['brand', 'pale']);
/** Univers à identité forte — pas de canvas pale */
const CANVAS_PALE_BLOCKED = new Set([
  'family', 'atelier-black', 'editorial-dark', 'dev',
  'commerce-editorial', 'industrial-precision', 'coastal-living',
  'apple-design',
  'fluent-2',
  'material-3',
]);
const CANVAS_PALE_UNIVERS = new Set([
  'swiss-minimal-light',
  'saas-tech-modern',
  'warm-atelier-light',
  'premium',
]);
/** Univers direction-only (couleurs via data-nova-theme) */
const PALETTE_UNIVERS = new Set([
  'premium',
  'commerce-editorial',
  'industrial-precision',
  'coastal-living',
  'apple-design',
  'fluent-2',
  /* material-3 : baseline démo propre — pas d’injection palette playground */
]);

/** Aligné shell CSS : overlay sidebar ≤ 64rem (= --nova-md). */
export const NOVA_SHELL_OVERLAY_MQ = '(width <= 64rem)';

let systemModeMql = null;
let systemModeHandler = null;

function rootElement() {
  return typeof document !== 'undefined' ? document.documentElement : null;
}

function resolvedMode(mode) {
  if (mode !== 'system') return mode;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function resolveUnivers(name) {
  return UNIVERS_ALIASES[name] ?? name;
}

function stopSystemModeListener() {
  if (systemModeMql && systemModeHandler) {
    systemModeMql.removeEventListener('change', systemModeHandler);
  }
  systemModeMql = null;
  systemModeHandler = null;
}

function startSystemModeListener(root) {
  stopSystemModeListener();
  if (typeof window === 'undefined' || !window.matchMedia || !root) return;
  systemModeMql = window.matchMedia('(prefers-color-scheme: dark)');
  systemModeHandler = () => {
    if (root.dataset.novaModePreference === 'system') {
      root.dataset.novaMode = systemModeMql.matches ? 'dark' : 'light';
    }
  };
  systemModeMql.addEventListener('change', systemModeHandler);
}

function normalizeThemeState(api) {
  const root = rootElement();
  if (!root) return;

  const u = api.getUnivers();
  if (u === 'atelier-black') {
    const pref = root.dataset.novaModePreference;
    if (pref !== 'system') {
      root.dataset.novaModePreference = pref || api.getMode() || 'dark';
    }
    root.dataset.novaMode = 'dark';
    stopSystemModeListener();
  }

  if (!api.supportsCanvasPale() && api.getCanvas() === 'pale') {
    delete root.dataset.novaCanvas;
  }

  if (api.getCanvas() === 'pale' && api.getMode() === 'dark') {
    if (!root.dataset.novaModePreference) {
      root.dataset.novaModePreference = 'dark';
    }
    root.dataset.novaMode = 'light';
    stopSystemModeListener();
  }
}

export const theme = {
  names: [...THEMES],
  universNames: [...UNIVERS_CANONICAL],
  universAliases: { ...UNIVERS_ALIASES },
  modes: [...MODES],
  canvasNames: [...CANVAS],
  canvasPaleBlocked: [...CANVAS_PALE_BLOCKED],
  set(name) {
    if (!THEMES.has(name)) throw new TypeError(`Unknown Nova theme: ${name}`);
    const root = rootElement();
    if (root) root.dataset.novaTheme = name;
    normalizeThemeState(this);
  },
  get() { return rootElement()?.dataset.novaTheme ?? null; },
  clear() {
    const root = rootElement();
    if (root) delete root.dataset.novaTheme;
    normalizeThemeState(this);
  },
  /** v1.5 — univers sectoriel (data-nova-univers), alias acceptés */
  setUnivers(name) {
    const canonical = resolveUnivers(name);
    if (!UNIVERS_CANONICAL.has(canonical)) throw new TypeError(`Unknown Nova univers: ${name}`);
    const root = rootElement();
    if (root) root.dataset.novaUnivers = canonical;
    normalizeThemeState(this);
  },
  getUnivers() { return rootElement()?.dataset.novaUnivers ?? null; },
  clearUnivers() {
    const root = rootElement();
    if (root) delete root.dataset.novaUnivers;
    normalizeThemeState(this);
  },
  /** Univers direction-only ; les couleurs viennent de data-nova-theme */
  isPaletteUnivers(name = this.getUnivers()) {
    return PALETTE_UNIVERS.has(resolveUnivers(name ?? ''));
  },
  /**
   * Canvas pale — toute couleur Premium (7) + palettes apps + swiss/tech/atelier.
   * Exclus : family, atelier-black, editorial-dark, dev.
   */
  supportsCanvasPale(universName = this.getUnivers(), themeName = this.get()) {
    const u = resolveUnivers(universName ?? '') || null;
    if (u && CANVAS_PALE_BLOCKED.has(u)) return false;
    /* Premium × n’importe quelle palette couleur, ou premium seul */
    if (u === 'premium') return true;
    if (themeName && THEMES.has(themeName) && (!u || CANVAS_PALE_UNIVERS.has(u))) return true;
    if (!u && themeName && THEMES.has(themeName)) return true;
    if (u && CANVAS_PALE_UNIVERS.has(u)) return true;
    return false;
  },
  setCanvas(name) {
    if (!CANVAS.has(name)) throw new TypeError(`Unknown Nova canvas: ${name}`);
    const root = rootElement();
    if (!root) return;
    if (name === 'brand') {
      delete root.dataset.novaCanvas;
      return;
    }
    if (!this.supportsCanvasPale()) {
      delete root.dataset.novaCanvas;
      return;
    }
    /* Pale = surfaces light only — forcer le mode clair sans perdre la préférence */
    if (this.getMode() === 'dark') {
      if (!root.dataset.novaModePreference) {
        root.dataset.novaModePreference = 'dark';
      }
      root.dataset.novaMode = 'light';
      stopSystemModeListener();
    }
    root.dataset.novaCanvas = name;
  },
  getCanvas() {
    return rootElement()?.dataset.novaCanvas ?? 'brand';
  },
  clearCanvas() {
    const root = rootElement();
    if (root) delete root.dataset.novaCanvas;
  },
  setMode(mode) {
    if (!MODES.has(mode)) throw new TypeError(`Unknown Nova mode: ${mode}`);
    const root = rootElement();
    if (!root) return;
    /* Atelier Black = dark only (préférence conservée si system) */
    const u = this.getUnivers();
    if (u === 'atelier-black' && mode !== 'dark' && mode !== 'system') {
      mode = 'dark';
    }
    if (mode === 'system') {
      root.dataset.novaMode = resolvedMode('system');
      root.dataset.novaModePreference = 'system';
      if (u === 'atelier-black') {
        root.dataset.novaMode = 'dark';
        stopSystemModeListener();
      } else {
        startSystemModeListener(root);
      }
    } else {
      root.dataset.novaMode = mode;
      delete root.dataset.novaModePreference;
      stopSystemModeListener();
    }
    if (this.getCanvas() === 'pale' && root.dataset.novaMode === 'dark') {
      delete root.dataset.novaCanvas;
    }
  },
  getMode() { return rootElement()?.dataset.novaMode ?? 'light'; },
  getModePreference() { return rootElement()?.dataset.novaModePreference ?? this.getMode(); },
  /** A06 — retire le listener OS (tests / teardown). */
  disposeModeListener() {
    stopSystemModeListener();
  },
};
