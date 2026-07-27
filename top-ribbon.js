(() => {
  const ribbon = document.querySelector('.top-ribbon');
  if (!ribbon) return;

  let framePending = false;

  const updateRibbon = () => {
    ribbon.classList.toggle('top-ribbon--scrolled', window.scrollY > 24);
    framePending = false;
  };

  const handleScroll = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateRibbon);
  };

  updateRibbon();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('pageshow', updateRibbon);
})();
