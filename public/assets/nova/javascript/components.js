import { NOVA_SHELL_OVERLAY_MQ } from './theme.js';

const SELECTORS = {
  modalOpen: '[data-nova-modal-open]', modalClose: '[data-nova-modal-close]',
  dropdown: '[data-nova-dropdown]', dropdownToggle: '[data-nova-dropdown-toggle]',
  tab: '[data-nova-tab]', accordion: '[data-nova-accordion]',
  drawerOpen: '[data-nova-drawer-open]', drawerClose: '[data-nova-drawer-close]',
  toast: '[data-nova-toast]',
  header: '[data-nova-header]',
  headerToggle: '[data-nova-header-toggle]',
  shell: '[data-nova-shell]',
  shellToggle: '[data-nova-shell-toggle]',
  shellBackdrop: '[data-nova-shell-backdrop]',
};

const query = (root, selector) => root?.querySelector?.(selector) ?? null;
const closest = (node, selector) => node?.closest?.(selector) ?? null;

function cssEscape(value) {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }
  return String(value).replace(/([\0-\x1f\x7f-\x9f!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, '\\$1');
}

/** A14 — une instance d’interactions par root. */
const interactionsRegistry = new WeakMap();

function setExpanded(button, expanded) {
  button?.setAttribute('aria-expanded', String(expanded));
}

function closeDropdown(dropdown) {
  if (!dropdown) return;
  dropdown.classList.remove('is-open');
  setExpanded(query(dropdown, SELECTORS.dropdownToggle), false);
}

function setBackgroundInert(drawer, inert) {
  const rootNode = drawer?.getRootNode?.() ?? document;
  const host = rootNode.body ?? rootNode.documentElement;
  if (!host || !drawer) return;
  for (const child of host.children) {
    if (child === drawer || child.contains(drawer) || drawer.contains(child)) continue;
    if (inert) child.setAttribute('inert', '');
    else child.removeAttribute('inert');
  }
}

function closeDrawer(drawer) {
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  const opener = drawer._novaOpener
    ?? (drawer.id ? document.querySelector(`[data-nova-drawer-open="${cssEscape(drawer.id)}"]`) : null);
  setExpanded(opener, false);
  drawer.removeAttribute('aria-modal');
  setBackgroundInert(drawer, false);
  opener?.focus?.();
  drawer._novaOpener = null;
}

function setHeaderOpen(header, open) {
  if (!header) return;
  header.classList.toggle('is-open', open);
  const toggle = query(header, SELECTORS.headerToggle);
  setExpanded(toggle, open);
  const panelId = toggle?.getAttribute('aria-controls');
  const panel = panelId ? query(header, `#${cssEscape(panelId)}`) : query(header, '.nova-header-panel');
  if (open) focusFirst(panel ?? header);
  else toggle?.focus?.();
}

function closeHeader(header) {
  setHeaderOpen(header, false);
}

function isShellOverlayMode() {
  return typeof window !== 'undefined'
    && window.matchMedia?.(NOVA_SHELL_OVERLAY_MQ)?.matches === true;
}

function setShellNavOpen(shell, open) {
  if (!shell) return;
  shell.classList.toggle('is-nav-open', open);
  const toggle = query(shell, SELECTORS.shellToggle);
  setExpanded(toggle, open);
  const sidebar = query(shell, '.nova-sidebar');
  if (sidebar) {
    /* A13 — aria-hidden seulement en mode overlay (≤64rem). Desktop = sidebar toujours visible. */
    if (isShellOverlayMode()) {
      sidebar.setAttribute('aria-hidden', String(!open));
      if (open) sidebar.setAttribute('aria-modal', 'true');
      else sidebar.removeAttribute('aria-modal');
    } else {
      sidebar.removeAttribute('aria-hidden');
      sidebar.removeAttribute('aria-modal');
    }
  }
  const backdrop = query(shell, SELECTORS.shellBackdrop);
  if (backdrop) backdrop.hidden = !open;
  if (open) focusFirst(sidebar ?? shell);
  else toggle?.focus?.();
}

function closeShell(shell) {
  setShellNavOpen(shell, false);
}

function focusFirst(container) {
  query(container, 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')?.focus();
}

function isFocusable(el) {
  if (!el || el.disabled || el.hidden) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.closest('[hidden], [inert], [aria-hidden="true"]') && !el.closest('[data-nova-drawer].is-open')) {
    return false;
  }
  return true;
}

function activateTab(list, tab) {
  if (!list || !tab) return;
  const targetId = tab.getAttribute('aria-controls');
  if (!targetId) return;
  const scope = list.closest('[data-nova-tabs]') ?? list.parentElement;
  list.querySelectorAll(SELECTORS.tab).forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  const controlled = new Set(
    [...list.querySelectorAll(SELECTORS.tab)]
      .map(item => item.getAttribute('aria-controls'))
      .filter(Boolean),
  );
  scope?.querySelectorAll('[role="tabpanel"]').forEach(panel => {
    if (!controlled.has(panel.id)) return;
    panel.hidden = panel.id !== targetId;
  });
}

/** A11 — ferme uniquement le dernier overlay ouvert (pile). */
function closeTopOverlay(root) {
  const dialogs = [...root.querySelectorAll('dialog[open]')];
  if (dialogs.length) {
    const dialog = dialogs[dialogs.length - 1];
    if (typeof dialog.close === 'function') dialog.close();
    dialog.removeAttribute('open');
    return true;
  }
  const drawer = root.querySelector('[data-nova-drawer].is-open');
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

export function createInteractions(root = typeof document !== 'undefined' ? document : null) {
  if (!root?.addEventListener) return { destroy() {} };

  const existing = interactionsRegistry.get(root);
  if (existing) return existing;

  let destroyed = false;
  let shellMq = null;
  let shellMqHandler = null;

  const syncShellA11y = () => {
    root.querySelectorAll(SELECTORS.shell).forEach(shell => {
      const open = shell.classList.contains('is-nav-open');
      setShellNavOpen(shell, open);
    });
  };

  if (typeof window !== 'undefined' && window.matchMedia) {
    shellMq = window.matchMedia(NOVA_SHELL_OVERLAY_MQ);
    shellMqHandler = () => syncShellA11y();
    shellMq.addEventListener('change', shellMqHandler);
  }

  const onClick = (event) => {
    const target = event.target;

    const modalOpener = closest(target, SELECTORS.modalOpen);
    if (modalOpener) {
      const dialog = query(root, `#${cssEscape(modalOpener.dataset.novaModalOpen)}`);
      if (dialog?.showModal) dialog.showModal();
      else if (dialog) dialog.setAttribute('open', '');
      return;
    }
    const modalCloser = closest(target, SELECTORS.modalClose);
    if (modalCloser) {
      const dialog = closest(modalCloser, 'dialog');
      if (dialog?.close) dialog.close();
      else dialog?.removeAttribute('open');
      return;
    }

    const dropdownToggle = closest(target, SELECTORS.dropdownToggle);
    if (dropdownToggle) {
      const dropdown = closest(dropdownToggle, SELECTORS.dropdown);
      const opening = !dropdown?.classList.contains('is-open');
      root.querySelectorAll(SELECTORS.dropdown).forEach(item => closeDropdown(item));
      if (opening && dropdown) {
        dropdown.classList.add('is-open');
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
      const panelId = accordion.getAttribute('aria-controls');
      const panel = panelId ? query(root, `#${cssEscape(panelId)}`) : null;
      const expanded = accordion.getAttribute('aria-expanded') === 'true';
      setExpanded(accordion, !expanded);
      if (panel) panel.hidden = expanded;
      return;
    }

    const drawerOpener = closest(target, SELECTORS.drawerOpen);
    if (drawerOpener) {
      const drawer = query(root, `#${cssEscape(drawerOpener.dataset.novaDrawerOpen)}`);
      if (drawer) {
        drawer._novaOpener = drawerOpener;
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        drawer.setAttribute('aria-modal', 'true');
        setExpanded(drawerOpener, true);
        setBackgroundInert(drawer, true);
        focusFirst(drawer);
      }
      return;
    }
    const drawerCloser = closest(target, SELECTORS.drawerClose);
    if (drawerCloser) {
      closeDrawer(closest(drawerCloser, '[data-nova-drawer]'));
      return;
    }

    const headerToggle = closest(target, SELECTORS.headerToggle);
    if (headerToggle) {
      const header = closest(headerToggle, SELECTORS.header);
      setHeaderOpen(header, !header?.classList.contains('is-open'));
      return;
    }

    const shellToggle = closest(target, SELECTORS.shellToggle);
    if (shellToggle) {
      const shell = closest(shellToggle, SELECTORS.shell);
      setShellNavOpen(shell, !shell?.classList.contains('is-nav-open'));
      return;
    }
    const shellBackdrop = closest(target, SELECTORS.shellBackdrop);
    if (shellBackdrop) {
      closeShell(closest(shellBackdrop, SELECTORS.shell));
      return;
    }

    const toastTrigger = closest(target, SELECTORS.toast);
    if (toastTrigger) showToast(toastTrigger.dataset.novaToast, { root, variant: toastTrigger.dataset.novaToastVariant ?? 'info' });
  };

  const onKeydown = (event) => {
    const activeDrawer = root.querySelector('[data-nova-drawer].is-open');
    if (event.key === 'Tab' && activeDrawer) {
      const focusable = [...activeDrawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(isFocusable);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !activeDrawer.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    }

    const tab = closest(event.target, SELECTORS.tab);
    const list = tab && closest(tab, '[role="tablist"]');
    if (list && (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End')) {
      const orientation = list.getAttribute('aria-orientation') === 'vertical' ? 'vertical' : 'horizontal';
      const tabs = [...list.querySelectorAll(SELECTORS.tab)].filter(item => !item.disabled);
      const index = tabs.indexOf(tab);
      if (index < 0) return;

      let nextIndex = index;
      if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      else if (orientation === 'horizontal' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        nextIndex = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      } else if (orientation === 'vertical' && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        nextIndex = (index + (event.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
      } else {
        return;
      }

      event.preventDefault();
      const next = tabs[nextIndex];
      activateTab(list, next);
      next?.focus();
      return;
    }

    if (event.key !== 'Escape') return;
    closeTopOverlay(root);
  };

  const onPointer = (event) => {
    if (closest(event.target, SELECTORS.dropdown)) return;
    root.querySelectorAll(SELECTORS.dropdown).forEach(closeDropdown);
  };

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKeydown);
  root.addEventListener('click', onPointer, true);

  const controller = {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('click', onPointer, true);
      if (shellMq && shellMqHandler) {
        shellMq.removeEventListener('change', shellMqHandler);
      }
      root.querySelectorAll('[data-nova-drawer].is-open').forEach(closeDrawer);
      interactionsRegistry.delete(root);
    },
  };

  interactionsRegistry.set(root, controller);
  return controller;
}

export function showToast(message, { root = typeof document !== 'undefined' ? document : null, duration = 4000, variant = 'info' } = {}) {
  if (!root || !message) return null;
  let region = query(root, '[data-nova-toast-region]');
  if (!region) {
    region = document.createElement('div');
    region.className = 'nova-toast-region';
    region.dataset.novaToastRegion = '';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'false');
    (root.body ?? root).append(region);
  }
  const toast = document.createElement('div');
  toast.className = `nova-toast nova-toast-${['success', 'warning', 'danger', 'info'].includes(variant) ? variant : 'info'}`;
  toast.setAttribute('role', variant === 'danger' ? 'alert' : 'status');
  toast.textContent = String(message);
  region.append(toast);
  const timer = setTimeout(() => toast.remove(), Math.max(0, duration));
  return { element: toast, dismiss() { clearTimeout(timer); toast.remove(); } };
}

export const interactions = { init: createInteractions, toast: showToast };
