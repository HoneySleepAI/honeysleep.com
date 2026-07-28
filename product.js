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

  const ribbon = document.querySelector('.product-ribbon');
  let cinematicControllers = [];
  let cinematicSetupPromise = null;
  let cinematicPageActive = true;
  let ribbonObserver = null;

  const getRibbonHeight = () => Math.ceil(ribbon?.getBoundingClientRect().height || 0);

  const syncRibbonHeight = () => {
    if (!page) return;
    const height = getRibbonHeight();
    if (height > 0) page.style.setProperty('--product-ribbon-height', `${height}px`);
  };

  const getSceneTargets = (runway) => {
    if (!runway) return [];
    const targets = [...runway.querySelectorAll('[data-cinematic-scene]')].map((scene) => {
      const media = scene.querySelector('.product-feature__media');
      const image = media?.querySelector('img');
      const copy = scene.querySelector('.product-feature__copy');
      const note = scene.querySelector('.product-media-note');
      return { scene, media, image, copy, note };
    });
    return targets.length && targets.every(({ media, image, copy, note }) => media && image && copy && note)
      ? targets
      : [];
  };

  const setRunwayActive = (runway, isActive) => {
    runway?.classList.toggle('is-cinematic-active', isActive);
  };

  const cleanupCinematicScroll = () => {
    cinematicControllers.forEach(({ context, runway }) => {
      context.revert();
      runway.classList.remove('is-cinematic-active');
      runway.classList.remove('is-cinematic-ready');
    });
    cinematicControllers = [];
    if (ribbonObserver) {
      ribbonObserver.disconnect();
      ribbonObserver = null;
    }
    if (page) {
      page.classList.remove('has-cinematic-scroll');
      page.style.removeProperty('--product-ribbon-height');
    }
  };

  const setupCinematicScroll = async () => {
    if (reducedMotion || !page) return;
    if (cinematicControllers.length) return;
    if (cinematicSetupPromise) return cinematicSetupPromise;

    cinematicSetupPromise = (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import('./node_modules/gsap/index.js'),
          import('./node_modules/gsap/ScrollTrigger.js')
        ]);

        if (!cinematicPageActive) return;

        gsap.registerPlugin(ScrollTrigger);

        const soloRunway = page.querySelector('[data-cinematic-runway="solo"]');
        const sequenceRunway = page.querySelector('[data-cinematic-runway="sequence"]');
        const soloTargets = getSceneTargets(soloRunway);
        const sequenceTargets = getSceneTargets(sequenceRunway);

        const createRunwayVisibilityTrigger = (runway) => ScrollTrigger.create({
          trigger: runway,
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => setRunwayActive(runway, true),
          onEnterBack: () => setRunwayActive(runway, true),
          onLeave: () => setRunwayActive(runway, false),
          onLeaveBack: () => setRunwayActive(runway, false)
        });

        const createSoloController = (runway, target) => {
          let timeline;
          const context = gsap.context(() => {
            createRunwayVisibilityTrigger(runway);
            timeline = gsap.timeline({
              scrollTrigger: {
                id: 'product-cinematic-solo',
                trigger: runway,
                start: () => `top top+=${getRibbonHeight()}`,
                end: 'bottom bottom',
                scrub: 0.65,
                invalidateOnRefresh: true
              }
            });

            timeline
              .fromTo(target.media, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, ease: 'none' }, 0)
              .fromTo(target.image, { scale: 1.025 }, { scale: 1, duration: 0.18, ease: 'none' }, 0)
              .fromTo(target.copy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'none' }, 0.12)
              .fromTo(target.note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, 0.12)
              .to(target.copy, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'none' }, 0.28)
              .to(target.note, { autoAlpha: 1, duration: 0.5, ease: 'none' }, 0.28)
              .to(target.copy, { autoAlpha: 0, y: -16, duration: 0.16, ease: 'none' }, 0.78)
              .to(target.note, { autoAlpha: 0, duration: 0.16, ease: 'none' }, 0.78)
              .to(target.media, { autoAlpha: 0, duration: 0.18, ease: 'none' }, 0.82)
              .to(target.image, { scale: 1.005, duration: 0.18, ease: 'none' }, 0.82);
          }, runway);

          runway.classList.add('is-cinematic-ready');
          return { context, runway, timeline };
        };

        const createSequenceController = (runway, targets) => {
          let timeline;
          const sceneStep = 1;
          const transitionDuration = 0.22;
          const heroHoldEnd = 0.78;

          const context = gsap.context(() => {
            createRunwayVisibilityTrigger(runway);
            gsap.set(targets.map(({ scene }) => scene), { autoAlpha: 0 });
            timeline = gsap.timeline({
              scrollTrigger: {
                id: 'product-cinematic-sequence',
                trigger: runway,
                start: () => `top top+=${getRibbonHeight()}`,
                end: 'bottom bottom',
                scrub: 0.65,
                invalidateOnRefresh: true
              }
            });

            targets.forEach((target, index) => {
              const sceneStart = index * sceneStep;
              const entryStart = index === 0 ? 0 : sceneStart - transitionDuration;
              const copyStart = sceneStart + 0.08;
              const exitStart = sceneStart + heroHoldEnd;

              timeline
                .fromTo(target.scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: transitionDuration, ease: 'none' }, entryStart)
                .fromTo(target.image, { scale: 1.025 }, { scale: 1, duration: transitionDuration, ease: 'none' }, entryStart)
                .fromTo(target.copy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'none' }, copyStart)
                .fromTo(target.note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, copyStart)
                .to(target.copy, { autoAlpha: 1, y: 0, duration: 0.54, ease: 'none' }, sceneStart + 0.24)
                .to(target.note, { autoAlpha: 1, duration: 0.54, ease: 'none' }, sceneStart + 0.24)
                .to(target.copy, { autoAlpha: 0, y: -16, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.note, { autoAlpha: 0, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.scene, { autoAlpha: 0, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.image, { scale: 1.005, duration: transitionDuration, ease: 'none' }, exitStart);
            });
          }, runway);

          runway.classList.add('is-cinematic-ready');
          return { context, runway, timeline };
        };

        syncRibbonHeight();

        if (soloRunway && soloTargets.length === 1) {
          try {
            cinematicControllers.push(createSoloController(soloRunway, soloTargets[0]));
          } catch (error) {
            soloRunway.classList.remove('is-cinematic-ready');
            console.warn('Solo cinematic runway unavailable.', error);
          }
        }

        if (sequenceRunway && sequenceTargets.length === 4) {
          try {
            cinematicControllers.push(createSequenceController(sequenceRunway, sequenceTargets));
          } catch (error) {
            sequenceRunway.classList.remove('is-cinematic-ready');
            console.warn('Sequence cinematic runway unavailable.', error);
          }
        }

        if (cinematicControllers.length) {
          page.classList.add('has-cinematic-scroll');
          if ('ResizeObserver' in window && ribbon) {
            ribbonObserver = new ResizeObserver(() => {
              syncRibbonHeight();
              ScrollTrigger.refresh();
            });
            ribbonObserver.observe(ribbon);
          }
          ScrollTrigger.refresh();
        }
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
