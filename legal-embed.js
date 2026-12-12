(() => {
  const embedded = new URLSearchParams(window.location.search).get('embed') === '1';
  document.documentElement.classList.toggle('is-embedded', embedded);
  if (!embedded) return;

  const scripts = document.querySelectorAll('script[src="./localization.js"]');
  scripts.forEach((script) => { script.type = 'text/plain'; });

  document.addEventListener('DOMContentLoaded', () => {
    document.body.dataset.embedded = 'true';
  }, { once: true });
})();
