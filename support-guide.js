(() => {
  const form = document.getElementById('waitlistFormFooter');
  const mobileNav = document.querySelector('.support-guide-mobile-nav');

  mobileNav?.addEventListener('click', (event) => {
    if (event.target.closest('a')) mobileNav.removeAttribute('open');
  });

  if (!form) return;

  const input = document.getElementById('waitlistEmailFooter');
  const submitButton = form.querySelector('.waitlist__submit');
  const success = document.getElementById('waitlistSuccessFooter');
  const error = document.getElementById('waitlistErrorFooter');
  const defaultLabel = submitButton.textContent;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = input.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = 'Please enter a valid email address.';
      error.style.display = 'block';
      input.focus();
      return;
    }

    error.style.display = 'none';
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;

    try {
      const title = document.querySelector('.support-guide-article h1')?.textContent.trim() || 'Guide';
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: `Support - ${title}` }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error('Waitlist request failed');

      form.style.display = 'none';
      success.style.display = 'block';
    } catch (_) {
      error.textContent = 'Something went wrong. Please try again.';
      error.style.display = 'block';
      submitButton.textContent = defaultLabel;
      submitButton.disabled = false;
    }
  });
})();
