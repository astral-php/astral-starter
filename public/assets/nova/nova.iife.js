(() => {
  // src/javascript/theme.js
  var THEMES = /* @__PURE__ */ new Set([
    "white",
    "blue",
    "maroon-light",
    "red",
    "indigo",
    "orange",
    "green",
    "mineral",
    "cobalt-steel",
    "ocean",
    "nebula",
    "aurora",
    "supernova"
  ]);
  var UNIVERS_CANONICAL = /* @__PURE__ */ new Set([
    "editorial-dark",
    "swiss-minimal-light",
    "saas-tech-modern",
    "warm-atelier-light",
    "dev",
    "premium",
    "family",
    "atelier-black",
    "commerce-editorial",
    "industrial-precision",
    "coastal-living",
    "apple-design",
    "fluent-2",
    "material-3"
  ]);
  var UNIVERS_ALIASES = {
    "swiss-light": "swiss-minimal-light",
    tech: "saas-tech-modern",
    "saas-atelier-light": "warm-atelier-light",
    /** Direction docs / site framework (ex. astral-php.dev) */
    "astral-dev": "dev",
    /** Parchment storybook (Family brief) */
    "storybook-parchment": "family",
    /** Studio minimal gold / noir */
    "atelier-noir": "atelier-black",
    /** Métier 1.7 */
    commerce: "commerce-editorial",
    industrial: "industrial-precision",
    coastal: "coastal-living",
    /** Plateforme 1.8 */
    apple: "apple-design",
    fluent: "fluent-2",
    fluent2: "fluent-2",
    material: "material-3",
    material3: "material-3",
    m3: "material-3"
  };
  var MODES = /* @__PURE__ */ new Set(["light", "dark", "system"]);
  var CANVAS = /* @__PURE__ */ new Set(["brand", "pale"]);
  var CANVAS_PALE_BLOCKED = /* @__PURE__ */ new Set([
    "family",
    "atelier-black",
    "editorial-dark",
    "dev",
    "commerce-editorial",
    "industrial-precision",
    "coastal-living",
    "apple-design",
    "fluent-2",
    "material-3"
  ]);
  var CANVAS_PALE_UNIVERS = /* @__PURE__ */ new Set([
    "swiss-minimal-light",
    "saas-tech-modern",
    "warm-atelier-light",
    "premium"
  ]);
  var PALETTE_UNIVERS = /* @__PURE__ */ new Set([
    "premium",
    "commerce-editorial",
    "industrial-precision",
    "coastal-living",
    "apple-design",
    "fluent-2"
    /* material-3 : baseline démo propre — pas d’injection palette playground */
  ]);
  var NOVA_SHELL_OVERLAY_MQ = "(width <= 64rem)";
  var systemModeMql = null;
  var systemModeHandler = null;
  function rootElement() {
    return typeof document !== "undefined" ? document.documentElement : null;
  }
  function resolvedMode(mode) {
    var _a2;
    if (mode !== "system") return mode;
    return typeof window !== "undefined" && ((_a2 = window.matchMedia) == null ? void 0 : _a2.call(window, "(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  }
  function resolveUnivers(name) {
    var _a2;
    return (_a2 = UNIVERS_ALIASES[name]) != null ? _a2 : name;
  }
  function stopSystemModeListener() {
    if (systemModeMql && systemModeHandler) {
      systemModeMql.removeEventListener("change", systemModeHandler);
    }
    systemModeMql = null;
    systemModeHandler = null;
  }
  function startSystemModeListener(root) {
    stopSystemModeListener();
    if (typeof window === "undefined" || !window.matchMedia || !root) return;
    systemModeMql = window.matchMedia("(prefers-color-scheme: dark)");
    systemModeHandler = () => {
      if (root.dataset.novaModePreference === "system") {
        root.dataset.novaMode = systemModeMql.matches ? "dark" : "light";
      }
    };
    systemModeMql.addEventListener("change", systemModeHandler);
  }
  function normalizeThemeState(api) {
    const root = rootElement();
    if (!root) return;
    const u = api.getUnivers();
    if (u === "atelier-black") {
      const pref = root.dataset.novaModePreference;
      if (pref !== "system") {
        root.dataset.novaModePreference = pref || api.getMode() || "dark";
      }
      root.dataset.novaMode = "dark";
      stopSystemModeListener();
    }
    if (!api.supportsCanvasPale() && api.getCanvas() === "pale") {
      delete root.dataset.novaCanvas;
    }
    if (api.getCanvas() === "pale" && api.getMode() === "dark") {
      if (!root.dataset.novaModePreference) {
        root.dataset.novaModePreference = "dark";
      }
      root.dataset.novaMode = "light";
      stopSystemModeListener();
    }
  }
  var theme = {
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
    get() {
      var _a2, _b;
      return (_b = (_a2 = rootElement()) == null ? void 0 : _a2.dataset.novaTheme) != null ? _b : null;
    },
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
    getUnivers() {
      var _a2, _b;
      return (_b = (_a2 = rootElement()) == null ? void 0 : _a2.dataset.novaUnivers) != null ? _b : null;
    },
    clearUnivers() {
      const root = rootElement();
      if (root) delete root.dataset.novaUnivers;
      normalizeThemeState(this);
    },
    /** Univers direction-only ; les couleurs viennent de data-nova-theme */
    isPaletteUnivers(name = this.getUnivers()) {
      return PALETTE_UNIVERS.has(resolveUnivers(name != null ? name : ""));
    },
    /**
     * Canvas pale — toute couleur Premium (7) + palettes apps + swiss/tech/atelier.
     * Exclus : family, atelier-black, editorial-dark, dev.
     */
    supportsCanvasPale(universName = this.getUnivers(), themeName = this.get()) {
      const u = resolveUnivers(universName != null ? universName : "") || null;
      if (u && CANVAS_PALE_BLOCKED.has(u)) return false;
      if (u === "premium") return true;
      if (themeName && THEMES.has(themeName) && (!u || CANVAS_PALE_UNIVERS.has(u))) return true;
      if (!u && themeName && THEMES.has(themeName)) return true;
      if (u && CANVAS_PALE_UNIVERS.has(u)) return true;
      return false;
    },
    setCanvas(name) {
      if (!CANVAS.has(name)) throw new TypeError(`Unknown Nova canvas: ${name}`);
      const root = rootElement();
      if (!root) return;
      if (name === "brand") {
        delete root.dataset.novaCanvas;
        return;
      }
      if (!this.supportsCanvasPale()) {
        delete root.dataset.novaCanvas;
        return;
      }
      if (this.getMode() === "dark") {
        if (!root.dataset.novaModePreference) {
          root.dataset.novaModePreference = "dark";
        }
        root.dataset.novaMode = "light";
        stopSystemModeListener();
      }
      root.dataset.novaCanvas = name;
    },
    getCanvas() {
      var _a2, _b;
      return (_b = (_a2 = rootElement()) == null ? void 0 : _a2.dataset.novaCanvas) != null ? _b : "brand";
    },
    clearCanvas() {
      const root = rootElement();
      if (root) delete root.dataset.novaCanvas;
    },
    setMode(mode) {
      if (!MODES.has(mode)) throw new TypeError(`Unknown Nova mode: ${mode}`);
      const root = rootElement();
      if (!root) return;
      const u = this.getUnivers();
      if (u === "atelier-black" && mode !== "dark" && mode !== "system") {
        mode = "dark";
      }
      if (mode === "system") {
        root.dataset.novaMode = resolvedMode("system");
        root.dataset.novaModePreference = "system";
        if (u === "atelier-black") {
          root.dataset.novaMode = "dark";
          stopSystemModeListener();
        } else {
          startSystemModeListener(root);
        }
      } else {
        root.dataset.novaMode = mode;
        delete root.dataset.novaModePreference;
        stopSystemModeListener();
      }
      if (this.getCanvas() === "pale" && root.dataset.novaMode === "dark") {
        delete root.dataset.novaCanvas;
      }
    },
    getMode() {
      var _a2, _b;
      return (_b = (_a2 = rootElement()) == null ? void 0 : _a2.dataset.novaMode) != null ? _b : "light";
    },
    getModePreference() {
      var _a2, _b;
      return (_b = (_a2 = rootElement()) == null ? void 0 : _a2.dataset.novaModePreference) != null ? _b : this.getMode();
    },
    /** A06 — retire le listener OS (tests / teardown). */
    disposeModeListener() {
      stopSystemModeListener();
    }
  };

  // src/javascript/components.js
  var SELECTORS = {
    modalOpen: "[data-nova-modal-open]",
    modalClose: "[data-nova-modal-close]",
    dropdown: "[data-nova-dropdown]",
    dropdownToggle: "[data-nova-dropdown-toggle]",
    tab: "[data-nova-tab]",
    accordion: "[data-nova-accordion]",
    drawerOpen: "[data-nova-drawer-open]",
    drawerClose: "[data-nova-drawer-close]",
    toast: "[data-nova-toast]",
    header: "[data-nova-header]",
    headerToggle: "[data-nova-header-toggle]",
    shell: "[data-nova-shell]",
    shellToggle: "[data-nova-shell-toggle]",
    shellBackdrop: "[data-nova-shell-backdrop]"
  };
  var query = (root, selector) => {
    var _a2, _b;
    return (_b = (_a2 = root == null ? void 0 : root.querySelector) == null ? void 0 : _a2.call(root, selector)) != null ? _b : null;
  };
  var closest = (node, selector) => {
    var _a2, _b;
    return (_b = (_a2 = node == null ? void 0 : node.closest) == null ? void 0 : _a2.call(node, selector)) != null ? _b : null;
  };
  function cssEscape(value) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
      return CSS.escape(value);
    }
    return String(value).replace(/([\0-\x1f\x7f-\x9f!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, "\\$1");
  }
  var interactionsRegistry = /* @__PURE__ */ new WeakMap();
  function setExpanded(button, expanded) {
    button == null ? void 0 : button.setAttribute("aria-expanded", String(expanded));
  }
  function closeDropdown(dropdown) {
    if (!dropdown) return;
    dropdown.classList.remove("is-open");
    setExpanded(query(dropdown, SELECTORS.dropdownToggle), false);
  }
  function setBackgroundInert(drawer, inert) {
    var _a2, _b, _c;
    const rootNode = (_b = (_a2 = drawer == null ? void 0 : drawer.getRootNode) == null ? void 0 : _a2.call(drawer)) != null ? _b : document;
    const host = (_c = rootNode.body) != null ? _c : rootNode.documentElement;
    if (!host || !drawer) return;
    for (const child of host.children) {
      if (child === drawer || child.contains(drawer) || drawer.contains(child)) continue;
      if (inert) child.setAttribute("inert", "");
      else child.removeAttribute("inert");
    }
  }
  function closeDrawer(drawer) {
    var _a2, _b;
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    const opener = (_a2 = drawer._novaOpener) != null ? _a2 : drawer.id ? document.querySelector(`[data-nova-drawer-open="${cssEscape(drawer.id)}"]`) : null;
    setExpanded(opener, false);
    drawer.removeAttribute("aria-modal");
    setBackgroundInert(drawer, false);
    (_b = opener == null ? void 0 : opener.focus) == null ? void 0 : _b.call(opener);
    drawer._novaOpener = null;
  }
  function setHeaderOpen(header, open) {
    var _a2;
    if (!header) return;
    header.classList.toggle("is-open", open);
    const toggle = query(header, SELECTORS.headerToggle);
    setExpanded(toggle, open);
    const panelId = toggle == null ? void 0 : toggle.getAttribute("aria-controls");
    const panel = panelId ? query(header, `#${cssEscape(panelId)}`) : query(header, ".nova-header-panel");
    if (open) focusFirst(panel != null ? panel : header);
    else (_a2 = toggle == null ? void 0 : toggle.focus) == null ? void 0 : _a2.call(toggle);
  }
  function closeHeader(header) {
    setHeaderOpen(header, false);
  }
  function isShellOverlayMode() {
    var _a2, _b;
    return typeof window !== "undefined" && ((_b = (_a2 = window.matchMedia) == null ? void 0 : _a2.call(window, NOVA_SHELL_OVERLAY_MQ)) == null ? void 0 : _b.matches) === true;
  }
  function setShellNavOpen(shell, open) {
    var _a2;
    if (!shell) return;
    shell.classList.toggle("is-nav-open", open);
    const toggle = query(shell, SELECTORS.shellToggle);
    setExpanded(toggle, open);
    const sidebar = query(shell, ".nova-sidebar");
    if (sidebar) {
      if (isShellOverlayMode()) {
        sidebar.setAttribute("aria-hidden", String(!open));
        if (open) sidebar.setAttribute("aria-modal", "true");
        else sidebar.removeAttribute("aria-modal");
      } else {
        sidebar.removeAttribute("aria-hidden");
        sidebar.removeAttribute("aria-modal");
      }
    }
    const backdrop = query(shell, SELECTORS.shellBackdrop);
    if (backdrop) backdrop.hidden = !open;
    if (open) focusFirst(sidebar != null ? sidebar : shell);
    else (_a2 = toggle == null ? void 0 : toggle.focus) == null ? void 0 : _a2.call(toggle);
  }
  function closeShell(shell) {
    setShellNavOpen(shell, false);
  }
  function focusFirst(container) {
    var _a2;
    (_a2 = query(container, 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')) == null ? void 0 : _a2.focus();
  }
  function isFocusable(el) {
    if (!el || el.disabled || el.hidden) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    if (el.closest('[hidden], [inert], [aria-hidden="true"]') && !el.closest("[data-nova-drawer].is-open")) {
      return false;
    }
    return true;
  }
  function activateTab(list, tab) {
    var _a2;
    if (!list || !tab) return;
    const targetId = tab.getAttribute("aria-controls");
    if (!targetId) return;
    const scope = (_a2 = list.closest("[data-nova-tabs]")) != null ? _a2 : list.parentElement;
    list.querySelectorAll(SELECTORS.tab).forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    const controlled = new Set(
      [...list.querySelectorAll(SELECTORS.tab)].map((item) => item.getAttribute("aria-controls")).filter(Boolean)
    );
    scope == null ? void 0 : scope.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
      if (!controlled.has(panel.id)) return;
      panel.hidden = panel.id !== targetId;
    });
  }
  function closeTopOverlay(root) {
    const dialogs = [...root.querySelectorAll("dialog[open]")];
    if (dialogs.length) {
      const dialog = dialogs[dialogs.length - 1];
      if (typeof dialog.close === "function") dialog.close();
      dialog.removeAttribute("open");
      return true;
    }
    const drawer = root.querySelector("[data-nova-drawer].is-open");
    if (drawer) {
      closeDrawer(drawer);
      return true;
    }
    const header = root.querySelector(`${SELECTORS.header}.is-open`);
    if (header) {
      closeHeader(header);
      return true;
    }
    const shell = root.querySelector(`${SELECTORS.shell}.is-nav-open`);
    if (shell) {
      closeShell(shell);
      return true;
    }
    const dropdown = root.querySelector(`${SELECTORS.dropdown}.is-open`);
    if (dropdown) {
      closeDropdown(dropdown);
      return true;
    }
    return false;
  }
  function createInteractions(root = typeof document !== "undefined" ? document : null) {
    if (!(root == null ? void 0 : root.addEventListener)) return { destroy() {
    } };
    const existing = interactionsRegistry.get(root);
    if (existing) return existing;
    let destroyed = false;
    let shellMq = null;
    let shellMqHandler = null;
    const syncShellA11y = () => {
      root.querySelectorAll(SELECTORS.shell).forEach((shell) => {
        const open = shell.classList.contains("is-nav-open");
        setShellNavOpen(shell, open);
      });
    };
    if (typeof window !== "undefined" && window.matchMedia) {
      shellMq = window.matchMedia(NOVA_SHELL_OVERLAY_MQ);
      shellMqHandler = () => syncShellA11y();
      shellMq.addEventListener("change", shellMqHandler);
    }
    const onClick = (event) => {
      var _a2;
      const target = event.target;
      const modalOpener = closest(target, SELECTORS.modalOpen);
      if (modalOpener) {
        const dialog = query(root, `#${cssEscape(modalOpener.dataset.novaModalOpen)}`);
        if (dialog == null ? void 0 : dialog.showModal) dialog.showModal();
        else if (dialog) dialog.setAttribute("open", "");
        return;
      }
      const modalCloser = closest(target, SELECTORS.modalClose);
      if (modalCloser) {
        const dialog = closest(modalCloser, "dialog");
        if (dialog == null ? void 0 : dialog.close) dialog.close();
        else dialog == null ? void 0 : dialog.removeAttribute("open");
        return;
      }
      const dropdownToggle = closest(target, SELECTORS.dropdownToggle);
      if (dropdownToggle) {
        const dropdown = closest(dropdownToggle, SELECTORS.dropdown);
        const opening = !(dropdown == null ? void 0 : dropdown.classList.contains("is-open"));
        root.querySelectorAll(SELECTORS.dropdown).forEach((item) => closeDropdown(item));
        if (opening && dropdown) {
          dropdown.classList.add("is-open");
          setExpanded(dropdownToggle, true);
        }
        return;
      }
      const tab = closest(target, SELECTORS.tab);
      if (tab) {
        const list = closest(tab, '[role="tablist"]');
        activateTab(list, tab);
        return;
      }
      const accordion = closest(target, SELECTORS.accordion);
      if (accordion) {
        const panelId = accordion.getAttribute("aria-controls");
        const panel = panelId ? query(root, `#${cssEscape(panelId)}`) : null;
        const expanded = accordion.getAttribute("aria-expanded") === "true";
        setExpanded(accordion, !expanded);
        if (panel) panel.hidden = expanded;
        return;
      }
      const drawerOpener = closest(target, SELECTORS.drawerOpen);
      if (drawerOpener) {
        const drawer = query(root, `#${cssEscape(drawerOpener.dataset.novaDrawerOpen)}`);
        if (drawer) {
          drawer._novaOpener = drawerOpener;
          drawer.classList.add("is-open");
          drawer.setAttribute("aria-hidden", "false");
          drawer.setAttribute("aria-modal", "true");
          setExpanded(drawerOpener, true);
          setBackgroundInert(drawer, true);
          focusFirst(drawer);
        }
        return;
      }
      const drawerCloser = closest(target, SELECTORS.drawerClose);
      if (drawerCloser) {
        closeDrawer(closest(drawerCloser, "[data-nova-drawer]"));
        return;
      }
      const headerToggle = closest(target, SELECTORS.headerToggle);
      if (headerToggle) {
        const header = closest(headerToggle, SELECTORS.header);
        setHeaderOpen(header, !(header == null ? void 0 : header.classList.contains("is-open")));
        return;
      }
      const shellToggle = closest(target, SELECTORS.shellToggle);
      if (shellToggle) {
        const shell = closest(shellToggle, SELECTORS.shell);
        setShellNavOpen(shell, !(shell == null ? void 0 : shell.classList.contains("is-nav-open")));
        return;
      }
      const shellBackdrop = closest(target, SELECTORS.shellBackdrop);
      if (shellBackdrop) {
        closeShell(closest(shellBackdrop, SELECTORS.shell));
        return;
      }
      const toastTrigger = closest(target, SELECTORS.toast);
      if (toastTrigger) showToast(toastTrigger.dataset.novaToast, { root, variant: (_a2 = toastTrigger.dataset.novaToastVariant) != null ? _a2 : "info" });
    };
    const onKeydown = (event) => {
      const activeDrawer = root.querySelector("[data-nova-drawer].is-open");
      if (event.key === "Tab" && activeDrawer) {
        const focusable = [...activeDrawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(isFocusable);
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (document.activeElement === first || !activeDrawer.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
      const tab = closest(event.target, SELECTORS.tab);
      const list = tab && closest(tab, '[role="tablist"]');
      if (list && (event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End")) {
        const orientation = list.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
        const tabs = [...list.querySelectorAll(SELECTORS.tab)].filter((item) => !item.disabled);
        const index = tabs.indexOf(tab);
        if (index < 0) return;
        let nextIndex = index;
        if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else if (orientation === "horizontal" && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        } else if (orientation === "vertical" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
          nextIndex = (index + (event.key === "ArrowDown" ? 1 : -1) + tabs.length) % tabs.length;
        } else {
          return;
        }
        event.preventDefault();
        const next = tabs[nextIndex];
        activateTab(list, next);
        next == null ? void 0 : next.focus();
        return;
      }
      if (event.key !== "Escape") return;
      closeTopOverlay(root);
    };
    const onPointer = (event) => {
      if (closest(event.target, SELECTORS.dropdown)) return;
      root.querySelectorAll(SELECTORS.dropdown).forEach(closeDropdown);
    };
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKeydown);
    root.addEventListener("click", onPointer, true);
    const controller = {
      destroy() {
        if (destroyed) return;
        destroyed = true;
        root.removeEventListener("click", onClick);
        root.removeEventListener("keydown", onKeydown);
        root.removeEventListener("click", onPointer, true);
        if (shellMq && shellMqHandler) {
          shellMq.removeEventListener("change", shellMqHandler);
        }
        root.querySelectorAll("[data-nova-drawer].is-open").forEach(closeDrawer);
        interactionsRegistry.delete(root);
      }
    };
    interactionsRegistry.set(root, controller);
    return controller;
  }
  function showToast(message, { root = typeof document !== "undefined" ? document : null, duration = 4e3, variant = "info" } = {}) {
    var _a2;
    if (!root || !message) return null;
    let region = query(root, "[data-nova-toast-region]");
    if (!region) {
      region = document.createElement("div");
      region.className = "nova-toast-region";
      region.dataset.novaToastRegion = "";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "false");
      ((_a2 = root.body) != null ? _a2 : root).append(region);
    }
    const toast = document.createElement("div");
    toast.className = `nova-toast nova-toast-${["success", "warning", "danger", "info"].includes(variant) ? variant : "info"}`;
    toast.setAttribute("role", variant === "danger" ? "alert" : "status");
    toast.textContent = String(message);
    region.append(toast);
    const timer = setTimeout(() => toast.remove(), Math.max(0, duration));
    return { element: toast, dismiss() {
      clearTimeout(timer);
      toast.remove();
    } };
  }
  var interactions = { init: createInteractions, toast: showToast };

  // src/javascript/index.js
  var Nova = { theme, interactions, createInteractions, showToast };
  var _a;
  if (typeof window !== "undefined") {
    window.Nova = Object.assign((_a = window.Nova) != null ? _a : {}, Nova);
  }
})();
