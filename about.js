(() => {
  const toggle = document.querySelector('.about-nav-toggle');
  const navigation = document.getElementById('about-navigation');

  const setMenuOpen = (open) => {
    if (!toggle || !navigation) return;
    toggle.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
    document.body.classList.toggle('about-menu-open', open);
  };

  if (toggle && navigation) {
    toggle.addEventListener('click', () => {
      setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
      setMenuOpen(false);
      toggle.focus();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  document.querySelectorAll('[data-about-waitlist]').forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const success = form.parentElement.querySelector('[data-about-success]');
    const error = form.parentElement.querySelector('[data-about-error]');
    if (!input || !button || !success || !error) return;

    const defaultLabel = button.textContent;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const email = input.value.trim();

      if (!emailPattern.test(email)) {
        error.textContent = 'Please enter a valid email address.';
        error.hidden = false;
        input.focus();
        return;
      }

      error.hidden = true;
      button.disabled = true;
      button.textContent = 'Sending...';

      try {
        const response = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, source: 'About' }),
        });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error('Request failed');
        form.hidden = true;
        success.hidden = false;
      } catch (_) {
        error.textContent = 'Something went wrong. Please try again.';
        error.hidden = false;
        button.disabled = false;
        button.textContent = defaultLabel;
      }
    });
  });
})();
