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

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else if (page && revealItems.length) {
    page.classList.add('is-reveal-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const ribbon = document.querySelector('.product-ribbon');
  const localNav = document.querySelector('[data-product-local-nav]');

  const syncStickyHeights = () => {
    const ribbonHeight = Math.ceil(ribbon?.getBoundingClientRect().height || 0);
    const localNavHeight = Math.ceil(localNav?.getBoundingClientRect().height || 0);
    if (ribbonHeight) page?.style.setProperty('--product-ribbon-height', `${ribbonHeight}px`);
    if (localNavHeight) page?.style.setProperty('--product-local-nav-height', `${localNavHeight}px`);
  };

  syncStickyHeights();
  if ('ResizeObserver' in window) {
    const stickyObserver = new ResizeObserver(syncStickyHeights);
    if (ribbon) stickyObserver.observe(ribbon);
    if (localNav) stickyObserver.observe(localNav);
  }

  const observeNavigation = (nav) => {
    if (!nav || !('IntersectionObserver' in window)) return;
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const targets = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
    const visible = new Set();
    const setCurrent = (target) => links.forEach((link) => {
      if (link.hash === `#${target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
      const active = targets.find((target) => visible.has(target));
      if (active) setCurrent(active);
    }, { rootMargin: '-32% 0px -60% 0px', threshold: 0 });
    targets.forEach((target) => observer.observe(target));
  };

  observeNavigation(localNav);
  observeNavigation(document.querySelector('.product-feature-index'));

  const trackProductEvent = (event, detail = {}) => {
    const payload = { event, ...detail };
    window.dataLayer?.push(payload);
    window.dispatchEvent(new CustomEvent('honeysleep:product', { detail: payload }));
  };

  document.addEventListener('product:explorer-select', (event) => {
    trackProductEvent('product_explorer_selected', { feature: event.detail.part });
  });

  document.querySelectorAll('.product-feature-index a').forEach((link) => {
    link.addEventListener('click', () => trackProductEvent('product_feature_selected', { feature: link.hash.slice(1) }));
  });

  document.querySelectorAll('a[href="#product-waitlist"]').forEach((link) => {
    link.addEventListener('click', () => trackProductEvent('product_waitlist_cta_selected', { placement: link.className || 'local-nav' }));
  });

  const milestoneTargets = [
    ['#product-comparison', 'product_comparison_reached'],
    ['#product-hub', 'product_hub_reached'],
  ].map(([selector, event]) => ({ node: document.querySelector(selector), event })).filter(({ node }) => node);
  const reached = new Set();
  if (milestoneTargets.length && 'IntersectionObserver' in window) {
    const milestoneObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const target = milestoneTargets.find(({ node }) => node === entry.target);
        if (!entry.isIntersecting || !target || reached.has(target.event)) return;
        reached.add(target.event);
        trackProductEvent(target.event);
        milestoneObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -45% 0px', threshold: 0.1 });
    milestoneTargets.forEach(({ node }) => milestoneObserver.observe(node));
  }

  const form = document.getElementById('product-waitlist-form');
  const status = document.getElementById('product-waitlist-status');
  const success = document.querySelector('[data-product-waitlist-success]');

  if (form && status && success) {
    const steps = [...form.querySelectorAll('[data-waitlist-step]')];
    const indicators = [...form.querySelectorAll('[data-waitlist-indicator]')];
    const errors = new Map([...form.querySelectorAll('[data-field-error]')].map((node) => [node.dataset.fieldError, node]));
    const fieldNames = [
      ['mattressSize', 'Choose a mattress size.'],
      ['sleepProblem', 'Choose at least one thing you would like to improve.'],
      ['purchaseTiming', 'Choose a purchase timeframe.'],
      ['email', 'Please enter a valid email address.'],
    ];
    let currentStep = 0;

    const controlsFor = (name) => [...form.elements].filter((control) => control.name === name);
    const valuesFor = (name) => controlsFor(name)
      .filter((control) => control.checked || (control.type !== 'checkbox' && control.type !== 'radio' && control.value))
      .map((control) => control.value.trim())
      .filter(Boolean);
    const valueFor = (name) => {
      const controls = controlsFor(name);
      const values = valuesFor(name);
      if (controls.some((control) => control.type === 'checkbox')) return values;
      return values[0] || '';
    };
    const setError = (name, message = '') => {
      const error = errors.get(name);
      if (error) error.textContent = message;
    };
    const validateField = (name, message) => {
      const controls = controlsFor(name);
      const value = valueFor(name);
      const valid = name === 'email'
        ? Boolean(controls[0]?.validity.valid && value)
        : name === 'sleepProblem'
          ? value.length >= 1 && value.length <= 3
          : Boolean(value);
      const errorMessage = name === 'sleepProblem' && value.length > 3
        ? 'Choose up to three.'
        : message;
      setError(name, valid ? '' : errorMessage);
      return valid;
    };
    const validateNames = (names) => {
      const invalid = fieldNames.filter(([name]) => names.includes(name)).filter(([name, message]) => !validateField(name, message));
      if (invalid.length) {
        const firstInvalid = controlsFor(invalid[0][0])[0];
        if (firstInvalid) firstInvalid.focus();
        trackProductEvent('product_waitlist_validation_failed', { field: invalid[0][0] });
        return false;
      }
      return true;
    };
    const showStep = (index, { focus = true } = {}) => {
      currentStep = index;
      steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
      indicators.forEach((indicator, stepIndex) => {
        if (stepIndex === index) indicator.setAttribute('aria-current', 'step');
        else indicator.removeAttribute('aria-current');
      });
      if (focus) steps[index]?.querySelector('input, select, button')?.focus();
    };

    form.classList.add('is-enhanced');
    showStep(0, { focus: false });

    controlsFor('sleepProblem').forEach((control) => {
      control.addEventListener('change', () => {
        const selected = valuesFor('sleepProblem');
        if (selected.length > 3) {
          control.checked = false;
          setError('sleepProblem', 'Choose up to three.');
        } else if (selected.length) {
          setError('sleepProblem');
        }
      });
    });

    form.querySelector('[data-waitlist-next]')?.addEventListener('click', () => {
      if (!validateNames(['mattressSize', 'sleepProblem'])) return;
      trackProductEvent('product_waitlist_step_1_completed');
      showStep(1);
    });
    form.querySelector('[data-waitlist-back]')?.addEventListener('click', () => showStep(0));

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (currentStep !== 1) {
        if (validateNames(['mattressSize', 'sleepProblem'])) showStep(1);
        return;
      }
      if (!validateNames(['purchaseTiming', 'email'])) return;
      const submitButton = form.querySelector('button[type="submit"]');
      status.textContent = 'Adding you to the private preview...';
      status.classList.remove('is-error');
      form.setAttribute('aria-busy', 'true');
      if (submitButton) submitButton.disabled = true;

      try {
        const response = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // Legacy email-only product forms continue to use JSON.stringify({ email, source: 'Product Preview' }).
          body: JSON.stringify({
            email: valueFor('email'),
            source: 'Product',
            mattressSize: valueFor('mattressSize'),
            sleepProblem: valueFor('sleepProblem'),
            purchaseTiming: valueFor('purchaseTiming'),
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) throw new Error('Waitlist submission failed');
        form.hidden = true;
        success.hidden = false;
        success.focus();
        trackProductEvent('product_waitlist_submitted');
      } catch (_) {
        status.textContent = "We couldn't add you right now. Please try again.";
        status.classList.add('is-error');
      } finally {
        form.removeAttribute('aria-busy');
        if (submitButton) submitButton.disabled = false;
      }
    });
  }
})();
