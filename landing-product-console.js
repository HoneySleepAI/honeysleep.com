(function productConsoleModule(globalObject, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }

  if (!globalObject?.document) return;

  const init = () => {
    globalObject.document
      .querySelectorAll('[data-product-console]')
      .forEach((root) => api.createProductConsole(root));
  };

  if (globalObject.document.readyState === 'loading') {
    globalObject.document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(typeof window === 'undefined' ? undefined : window, function createApi() {
  function getNextTabIndex(key, currentIndex, total) {
    if (!total) return currentIndex;
    if (key === 'ArrowRight') return (currentIndex + 1) % total;
    if (key === 'ArrowLeft') return (currentIndex - 1 + total) % total;
    if (key === 'Home') return 0;
    if (key === 'End') return total - 1;
    return currentIndex;
  }

  function createProductConsole(root) {
    if (!root?.querySelectorAll) return null;

    const tabs = [...root.querySelectorAll('[data-product-console-tab]')];
    const panels = [...root.querySelectorAll('[data-product-console-panel]')];
    const images = [...root.querySelectorAll('[data-product-console-image]')];

    if (!tabs.length || tabs.length !== panels.length || tabs.length !== images.length) return null;

    let selectedIndex = 0;
    const failedImages = new Set();

    function select(nextIndex, options = {}) {
      if (nextIndex < 0 || nextIndex >= tabs.length) return;
      selectedIndex = nextIndex;
      const visualIndex = failedImages.has(nextIndex) ? 0 : nextIndex;

      tabs.forEach((tab, index) => {
        const active = index === nextIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });

      panels.forEach((panel, index) => {
        const active = index === nextIndex;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });

      images.forEach((image, index) => {
        const active = index === visualIndex;
        image.classList.toggle('is-active', active);
        image.setAttribute('aria-hidden', String(!active));
      });

      if (options.focus) tabs[nextIndex].focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        const nextIndex = getNextTabIndex(event.key, index, tabs.length);
        if (nextIndex === index && !['Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        select(nextIndex, { focus: true });
      });
    });

    images.forEach((image, index) => {
      const media = image.querySelector?.('img');
      media?.addEventListener('error', () => {
        failedImages.add(index);
        image.classList.add('is-image-failed');
        if (selectedIndex === index) select(selectedIndex);
      });
    });

    root.classList.add('is-enhanced');
    select(0);
    return { select, get selectedIndex() { return selectedIndex; } };
  }

  return { createProductConsole, getNextTabIndex };
});
