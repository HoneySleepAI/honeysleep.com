const root = document.querySelector('[data-product-explorer]');

if (root) {
  const viewport = root.querySelector('.product-explorer__viewport');
  const image = root.querySelector('.product-explorer__image--current');
  const status = root.querySelector('.product-explorer__status');
  const overlay = root.querySelector('[data-explorer-overlay]');
  const overlayCount = root.querySelector('[data-explorer-overlay-count]');
  const overlayTitle = root.querySelector('[data-explorer-overlay-title]');
  const overlayDescription = root.querySelector('[data-explorer-overlay-description]');
  const overlayFacts = root.querySelector('[data-explorer-overlay-facts]');
  const hotspotButtons = [...root.querySelectorAll('[data-explorer-hotspot]')];

  const FEATURES = {
    companion: {
      index: '01',
      component: 'companion',
      title: 'Personalized sleep companion',
      description: 'See how you slept and keep the night within reach. Review personalized insights, adjust temperature, set alarms, play music, or switch on a soft night light.',
      facts: ['Sleep insights with personalized wellness guidance', 'Temperature, alarms, music and night-light controls'],
      scale: 2.8
    },
    climate: {
      index: '02',
      component: 'cover',
      title: 'Adaptive dual-zone climate',
      description: 'The system learns nightly patterns and adjusts the sleep surface automatically, while each side keeps its own temperature.',
      facts: ['Independent temperature control for both sides', 'Core automatic climate features with no subscription'],
      scale: 1.55
    },
    wake: {
      index: '03',
      component: 'cover',
      title: 'Gentle wake and sleep audio',
      description: 'Wake with a quiet vibration through the cover, then wind down or wake up with audio built into the sleep system.',
      facts: ['Gentle vibration alarm without a loud ringtone', 'Integrated music and sleep-sound playback'],
      scale: 2
    },
    textile: {
      index: '04',
      component: 'cover',
      title: 'Washable, skin-soft cover',
      description: 'A detachable sleep surface designed for nightly skin contact and easier everyday care.',
      facts: ['Removable cover for regular washing', 'TENCEL™ and fine-denier modal material specification'],
      scale: 2.05
    },
    hygiene: {
      index: '05',
      component: 'cover',
      title: 'Hygiene and water care',
      description: 'A scheduled high-temperature cycle supports cover hygiene, while water-care features help keep the circulation path clean and maintainable.',
      facts: ['High-temperature hygiene cycle', 'Silver-ion water care and water-quality maintenance alerts'],
      scale: 1.85
    },
    hub: {
      index: '06',
      component: 'hub',
      title: 'Quiet, accessory-ready hub',
      description: 'Local processing and climate hardware sit beside the bed, engineered for quiet operation and future system expansion.',
      facts: ['Operating noise: 30 dB at 1 metre', 'Reserved support for future pillow and blanket accessories'],
      scale: 2.5
    }
  };

  const VIEWS = {
    front: {
      src: './images/product-angle-front.png',
      alt: 'HoneySleep bed system shown from the front',
      positions: {
        companion: [14, 44],
        climate: [55, 57],
        wake: [56, 34],
        textile: [65, 73],
        hygiene: [76, 61],
        hub: [23, 62]
      }
    },
    perspective: {
      src: './images/product-angle-perspective.png',
      alt: 'HoneySleep bed system shown from a front perspective',
      positions: {
        companion: [8, 42],
        climate: [62, 53],
        wake: [57, 33],
        textile: [68, 72],
        hygiene: [78, 59],
        hub: [21, 60]
      }
    },
    top: {
      src: './images/product-angle-top.png',
      alt: 'HoneySleep bed system shown from above',
      positions: {
        companion: [21, 29],
        climate: [54, 58],
        wake: [57, 27],
        textile: [68, 72],
        hygiene: [77, 58],
        hub: [30, 39]
      }
    }
  };

  const FEATURE_VIEWS = {
    companion: 'perspective',
    climate: 'top',
    wake: 'top',
    textile: 'front',
    hygiene: 'front',
    hub: 'perspective'
  };

  let currentView = 'perspective';
  let currentPart = 'companion';
  let isFocused = false;

  Object.values(VIEWS).forEach(({ src }) => {
    const preload = new Image();
    preload.src = src;
  });

  function setHotspotPositions() {
    const positions = VIEWS[currentView].positions;
    hotspotButtons.forEach((button) => {
      const [x, y] = positions[button.dataset.explorerHotspot];
      button.style.setProperty('--hotspot-x', `${x}%`);
      button.style.setProperty('--hotspot-y', `${y}%`);
    });
  }

  function setFocus() {
    const [x, y] = VIEWS[currentView].positions[currentPart];
    viewport.style.setProperty('--focus-x', `${x}%`);
    viewport.style.setProperty('--focus-y', `${y}%`);
    viewport.style.setProperty('--focus-scale', FEATURES[currentPart].scale);
    viewport.classList.toggle('is-focused', isFocused);
    overlay.classList.toggle('is-visible', isFocused);
    overlay.classList.toggle('is-right', x < 50);
    overlay.classList.toggle('is-left', x >= 50);
    overlay.setAttribute('aria-hidden', String(!isFocused));
  }

  function updateFeature(part, focus = true) {
    const feature = FEATURES[part];
    currentPart = part;
    isFocused = focus;
    overlayCount.textContent = feature.index;
    overlayTitle.textContent = feature.title;
    overlayDescription.textContent = feature.description;
    overlayFacts.replaceChildren(...feature.facts.map((fact) => {
      const item = document.createElement('li');
      item.textContent = fact;
      return item;
    }));

    hotspotButtons.forEach((button) => {
      const active = button.dataset.explorerHotspot === part;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    setFocus();
    status.textContent = focus
      ? `${feature.title} close-up selected.`
      : `${feature.title} selected.`;
  }

  async function updateView(view, part) {
    const nextView = VIEWS[view];
    currentView = view;
    currentPart = part;
    isFocused = false;
    setFocus();

    image.src = nextView.src;
    await image.decode().catch(() => {});
    image.alt = nextView.alt;
    setHotspotPositions();
    updateFeature(part, true);
  }

  function buttonLabel(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  hotspotButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const part = button.dataset.explorerHotspot;
      const shouldFocus = part !== currentPart || !isFocused;
      const featureView = FEATURE_VIEWS[part];
      if (shouldFocus && featureView !== currentView) {
        await updateView(featureView, part);
      } else {
        updateFeature(part, shouldFocus);
      }
      if (!shouldFocus) {
        status.textContent = `${buttonLabel(currentView)} overview restored.`;
      }
    });
  });

  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isFocused) {
      isFocused = false;
      setFocus();
      status.textContent = `${buttonLabel(currentView)} overview restored.`;
    }
  });

  setHotspotPositions();
  updateFeature('companion', false);
}
