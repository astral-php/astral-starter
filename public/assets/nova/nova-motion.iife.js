(() => {
  // src/javascript/motion.js
  var REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
  function prefersReducedMotion() {
    return typeof window !== "undefined" && window.matchMedia && window.matchMedia(REDUCED_QUERY).matches;
  }
  function isMotionEnabled(root = document.documentElement) {
    return Boolean(root && root.getAttribute("data-nova-motion") === "on");
  }
  var NovaMotionController = class {
    constructor() {
      this.observer = null;
      this.rafScrollPending = false;
      this.boundOnScroll = this.handleScroll.bind(this);
      this.boundOnResize = this.repositionAllTabs.bind(this);
    }
    init(options = {}) {
      const root = options.root || document.documentElement;
      if (options.enable === true) {
        root.setAttribute("data-nova-motion", "on");
      }
      if (!isMotionEnabled(root)) {
        return this;
      }
      root.setAttribute("data-nova-motion-ready", "true");
      this.assignStaggerIndices();
      this.initScrollReveal();
      this.initTabs();
      this.initModals();
      this.initNavigation();
      this.initPointerEffects();
      this.initScrollProgress();
      return this;
    }
    enable() {
      document.documentElement.setAttribute("data-nova-motion", "on");
      return this.init();
    }
    disable() {
      const root = document.documentElement;
      root.setAttribute("data-nova-motion", "off");
      root.removeAttribute("data-nova-motion-ready");
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
    }
    refresh() {
      if (!isMotionEnabled()) {
        return;
      }
      this.assignStaggerIndices();
      this.initScrollReveal();
      this.initTabs();
      this.initPointerEffects();
    }
    assignStaggerIndices() {
      document.querySelectorAll(".nova-motion-stagger").forEach((container) => {
        const children = Array.from(container.children);
        children.forEach((child, index) => {
          if (!child.style.getPropertyValue("--nova-motion-stagger-index")) {
            child.style.setProperty("--nova-motion-stagger-index", String(index));
          }
          if (!child.classList.contains("nova-motion-reveal") && !child.classList.contains("nova-motion-mask")) {
            child.classList.add("nova-motion-reveal");
          }
        });
      });
    }
    initScrollReveal() {
      const targets = document.querySelectorAll(
        ".nova-motion-reveal, .nova-motion-mask, .nova-hero"
      );
      if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
        targets.forEach((el) => el.classList.add("is-visible"));
        return;
      }
      if (this.observer) {
        this.observer.disconnect();
      }
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              if (!entry.target.hasAttribute("data-nova-motion-repeat")) {
                this.observer.unobserve(entry.target);
              }
            } else if (entry.target.hasAttribute("data-nova-motion-repeat")) {
              entry.target.classList.remove("is-visible");
            }
          });
        },
        {
          rootMargin: "0px 0px -8% 0px",
          threshold: 0.08
        }
      );
      targets.forEach((el) => this.observer.observe(el));
    }
    initTabs(scope = document) {
      const tabLists = scope.querySelectorAll('.nova-tabs-list, .nova-tabs [role="tablist"]');
      tabLists.forEach((list) => {
        let indicator = list.querySelector(".nova-tabs-indicator");
        if (!indicator) {
          indicator = document.createElement("span");
          indicator.className = "nova-tabs-indicator";
          indicator.setAttribute("aria-hidden", "true");
          list.appendChild(indicator);
        }
        const updateIndicator = (tabEl) => {
          if (!tabEl) {
            return;
          }
          list.style.setProperty("--nova-tab-x", `${tabEl.offsetLeft}px`);
          list.style.setProperty("--nova-tab-w", String(tabEl.offsetWidth));
        };
        const activeTab = list.querySelector('[aria-selected="true"], .is-active') || list.querySelector('[role="tab"], button, a');
        updateIndicator(activeTab);
        if (!list.dataset.novaMotionTabsBound) {
          list.dataset.novaMotionTabsBound = "true";
          list.addEventListener("click", (e) => {
            const tab = e.target.closest('[role="tab"], .nova-tab');
            if (tab && list.contains(tab)) {
              requestAnimationFrame(() => updateIndicator(tab));
            }
          });
        }
      });
      window.removeEventListener("resize", this.boundOnResize);
      window.addEventListener("resize", this.boundOnResize, { passive: true });
    }
    repositionAllTabs() {
      document.querySelectorAll('.nova-tabs-list, .nova-tabs [role="tablist"]').forEach((list) => {
        const activeTab = list.querySelector('[aria-selected="true"], .is-active');
        if (activeTab) {
          list.style.setProperty("--nova-tab-x", `${activeTab.offsetLeft}px`);
          list.style.setProperty("--nova-tab-w", String(activeTab.offsetWidth));
        }
      });
    }
    initModals() {
      document.querySelectorAll("[data-nova-modal-close]").forEach((btn) => {
        if (btn.dataset.novaMotionBound) {
          return;
        }
        btn.dataset.novaMotionBound = "true";
        btn.addEventListener("click", () => {
          const dialog = btn.closest("dialog, .nova-modal");
          if (!dialog) {
            return;
          }
          if (typeof dialog.close === "function" && dialog.open) {
            dialog.close();
          } else {
            dialog.classList.remove("is-open");
          }
        });
      });
    }
    initNavigation() {
      this.handleScroll();
    }
    initPointerEffects() {
      if (prefersReducedMotion()) {
        return;
      }
      document.querySelectorAll(".nova-motion-spotlight").forEach((el) => {
        if (el.dataset.novaMotionSpotlightBound) {
          return;
        }
        el.dataset.novaMotionSpotlightBound = "true";
        el.addEventListener("pointermove", (e) => {
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--nova-sx", `${e.clientX - rect.left}px`);
          el.style.setProperty("--nova-sy", `${e.clientY - rect.top}px`);
        });
      });
      document.querySelectorAll(".nova-motion-magnetic").forEach((el) => {
        if (el.dataset.novaMotionMagneticBound) {
          return;
        }
        el.dataset.novaMotionMagneticBound = "true";
        const strength = Number.parseFloat(el.dataset.novaMotionStrength || "0.22");
        el.addEventListener("pointermove", (e) => {
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
          el.style.setProperty("--nova-mx", `${dx.toFixed(2)}px`);
          el.style.setProperty("--nova-my", `${dy.toFixed(2)}px`);
        });
        el.addEventListener("pointerleave", () => {
          el.style.setProperty("--nova-mx", "0px");
          el.style.setProperty("--nova-my", "0px");
        });
      });
    }
    initScrollProgress() {
      window.removeEventListener("scroll", this.boundOnScroll);
      window.addEventListener("scroll", this.boundOnScroll, { passive: true });
      this.handleScroll();
    }
    handleScroll() {
      if (this.rafScrollPending) {
        return;
      }
      this.rafScrollPending = true;
      requestAnimationFrame(() => {
        this.rafScrollPending = false;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        document.documentElement.style.setProperty("--nova-scroll-progress", progress.toFixed(4));
        document.querySelectorAll(".nova-navbar, .nova-header").forEach((nav) => {
          nav.dataset.scrolled = scrollTop > 16 ? "true" : "false";
        });
      });
    }
  };
  var motion = new NovaMotionController();
  function createMotion(options = {}) {
    const instance = new NovaMotionController();
    return instance.init(options);
  }
  if (typeof document !== "undefined") {
    const boot = () => {
      motion.init();
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
  var _a;
  if (typeof window !== "undefined") {
    window.NovaMotion = motion;
    window.Nova = (_a = window.Nova) != null ? _a : {};
    window.Nova.motion = motion;
    window.Nova.createMotion = createMotion;
  }
})();
