(() => {
  if (document.documentElement.classList.contains('is-embedded')) return;

  const script = document.createElement('script');
  script.src = './chat-widget.js';
  script.defer = true;
  document.body.appendChild(script);
})();
