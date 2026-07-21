(() => {
  const page = document.querySelector('.product-page');
  const menuToggle = document.getElementById('product-menu-toggle');
  const navigation = document.getElementById('product-navigation');

  const setMenuState = (isOpen) => {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    navigation.classList.toggle('is-open', isOpen);

    const label = menuToggle.querySelector('.product-menu-toggle__label');
    if (label) label.textContent = isOpen ? 'Close' : 'Menu';
  };

  if (menuToggle && navigation) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) setMenuState(false);
    }, { passive: true });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  const editorialRevealItems = revealItems.filter(
    (item) => !item.closest('.product-feature--cinematic')
  );

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else if (page && editorialRevealItems.length) {
    page.classList.add('is-reveal-ready');

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.12
    });

    editorialRevealItems.forEach((item) => revealObserver.observe(item));
  }

  let cinematicContext = null;
  let cinematicSetupPromise = null;
  let cinematicPageActive = true;

  const cleanupCinematicScroll = () => {
    if (cinematicContext) {
      cinematicContext.revert();
      cinematicContext = null;
    }
    if (page) page.classList.remove('has-cinematic-scroll');
  };

  const setupCinematicScroll = async () => {
    const scenes = page
      ? [...page.querySelectorAll('.product-feature--cinematic')]
      : [];

    if (reducedMotion || !page || !scenes.length) return;
    if (cinematicContext) return;
    if (cinematicSetupPromise) return cinematicSetupPromise;

    const sceneTargets = scenes.map((scene) => {
      const media = scene.querySelector('.product-feature__media');
      const image = media?.querySelector('img');
      const copy = scene.querySelector('.product-feature__copy');
      const note = scene.querySelector('.product-media-note');
      return { scene, media, image, copy, note };
    });
    if (sceneTargets.some(({ media, image, copy, note }) => !media || !image || !copy || !note)) return;

    cinematicSetupPromise = (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import('./node_modules/gsap/index.js'),
          import('./node_modules/gsap/ScrollTrigger.js')
        ]);

        if (!cinematicPageActive) return;

        gsap.registerPlugin(ScrollTrigger);
        cinematicContext = gsap.context(() => {}, page);
        page.classList.add('has-cinematic-scroll');

        let contextError = null;
        cinematicContext.add(() => {
          try {
            sceneTargets.forEach(({ scene, media, image, copy, note }, index) => {
              const copyEntryPosition = 0.04;
              const copyHoldPosition = 0.18;
              const copyHoldDuration = 0.60;

              const timeline = gsap.timeline({
                scrollTrigger: {
                  id: `product-cinematic-${index + 1}`,
                  trigger: scene,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.35,
                  invalidateOnRefresh: true
                }
              });

              timeline
                .fromTo(
                  media,
                  { autoAlpha: 0 },
                  { autoAlpha: 1, duration: 0.18, ease: 'none' },
                  0
                )
                .fromTo(
                  image,
                  { scale: 1.025 },
                  { scale: 1, duration: 0.18, ease: 'none' },
                  0
                )
                .fromTo(
                  copy,
                  { autoAlpha: 0, y: 24 },
                  { autoAlpha: 1, y: 0, duration: 0.14, ease: 'none' },
                  copyEntryPosition
                )
                .fromTo(
                  note,
                  { autoAlpha: 0 },
                  { autoAlpha: 1, duration: 0.14, ease: 'none' },
                  copyEntryPosition
                )
                .to(copy, { autoAlpha: 1, y: 0, duration: copyHoldDuration, ease: 'none' }, copyHoldPosition)
                .to(note, { autoAlpha: 1, duration: copyHoldDuration, ease: 'none' }, copyHoldPosition)
                .to(media, { autoAlpha: 1, duration: 0.60, ease: 'none' }, 0.18)
                .to(image, { scale: 1, duration: 0.60, ease: 'none' }, 0.18)
                .to(copy, { autoAlpha: 0, y: -16, duration: 0.22, ease: 'none' }, 0.78)
                .to(note, { autoAlpha: 0, duration: 0.22, ease: 'none' }, 0.78)
                .to(media, { autoAlpha: 0, duration: 0.22, ease: 'none' }, 0.78)
                .to(image, { scale: 1.005, duration: 0.22, ease: 'none' }, 0.78);
            });
          } catch (error) {
            contextError = error;
          }
        });

        if (contextError) throw contextError;
        ScrollTrigger.refresh();
      } catch (error) {
        cleanupCinematicScroll();
        console.warn('Cinematic scroll enhancement unavailable.', error);
      } finally {
        cinematicSetupPromise = null;
      }
    })();

    return cinematicSetupPromise;
  };

  window.addEventListener('pagehide', () => {
    cinematicPageActive = false;
    cleanupCinematicScroll();
  });

  window.addEventListener('pageshow', (event) => {
    cinematicPageActive = true;
    if (event.persisted) void setupCinematicScroll();
  });

  void setupCinematicScroll();

  const form = document.getElementById('product-waitlist-form');
  const emailInput = document.getElementById('product-waitlist-email');
  const status = document.getElementById('product-waitlist-status');

  if (!form || !emailInput || !status) return;

  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : 'Join the waitlist';

  const setStatus = (message, type = '') => {
    status.textContent = message;
    status.classList.toggle('is-success', type === 'success');
    status.classList.toggle('is-error', type === 'error');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValidEmail) {
      setStatus('Please enter a valid email address.', 'error');
      emailInput.focus();
      return;
    }

    setStatus('Adding you to the private preview…');
    emailInput.disabled = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
    }

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'Product' })
      });

      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Waitlist submission failed');

      form.reset();
      setStatus("You're on the private preview list.", 'success');
    } catch (error) {
      setStatus("We couldn't add you right now. Please try again.", 'error');
    } finally {
      emailInput.disabled = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  });
})();
