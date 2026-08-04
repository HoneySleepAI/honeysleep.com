const root = document.querySelector('[data-product-explorer]');

if (root) {
  const viewport = root.querySelector('.product-explorer__viewport');
  const status = root.querySelector('.product-explorer__status');
  const overlay = root.querySelector('[data-explorer-overlay]');
  const overlayTitle = root.querySelector('[data-explorer-overlay-title]');
  const overlayDescription = root.querySelector('[data-explorer-overlay-description]');
  const overlayFacts = root.querySelector('[data-explorer-overlay-facts]');
  const hotspotButtons = [...root.querySelectorAll('[data-explorer-hotspot]')];

  const FEATURES = {
    companion: {
      title: 'Personalized sleep companion',
      description: 'See how you slept and keep the night within reach. Review personalized insights, adjust temperature, set alarms, play music, or switch on a soft night light.',
      facts: ['Sleep insights with personalized wellness guidance', 'Temperature, alarms, music and night-light controls'],
      scale: 2.8
    },
    hub: {
      title: 'Ultra quiet hub',
      description: 'The hub keeps local processing and climate hardware beside the bed while operating more quietly than a whisper.',
      facts: ['Operating noise: 30 dB at 1 metre', 'Core sleep processing stays in the room'],
      scale: 2.5
    },
    bedside: {
      title: 'Bedside control button',
      description: 'Make quick comfort adjustments from the side of the bed without reaching for your phone.',
      facts: ['Warmer and cooler controls within reach', 'Simple physical control during the night'],
      scale: 2.6
    },
    climate: {
      title: 'Dual-side temperature control',
      description: 'Each side keeps its own temperature and adjusts independently as the night changes.',
      facts: ['Independent temperature control for both sides', 'Automatic overnight climate adjustment'],
      scale: 1.65
    },
    sound: {
      title: 'Integrated sound system',
      description: 'Sleep sounds and music play through the cover without earbuds, loose wires, or another device to charge.',
      facts: ['Integrated music and sleep-sound playback', 'Audio across the bed without a wearable'],
      scale: 2
    }
  };

  const HOTSPOT_POSITIONS = {
    companion: [8.6, 45.3],
    hub: [21.8, 66.6],
    bedside: [34.2, 56],
    climate: [57.6, 48],
    sound: [71.2, 66.5]
  };

  let currentPart = 'companion';
  let isFocused = false;

  function setHotspotPositions() {
    hotspotButtons.forEach((button) => {
      const [x, y] = HOTSPOT_POSITIONS[button.dataset.explorerHotspot];
      button.style.setProperty('--hotspot-x', `${x}%`);
      button.style.setProperty('--hotspot-y', `${y}%`);
    });
  }

  function setFocus() {
    const [x, y] = HOTSPOT_POSITIONS[currentPart];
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

  hotspotButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const part = button.dataset.explorerHotspot;
      const shouldFocus = part !== currentPart || !isFocused;
      updateFeature(part, shouldFocus);
      root.dispatchEvent(new CustomEvent('product:explorer-select', {
        bubbles: true,
        detail: { part, focused: shouldFocus },
      }));
      if (!shouldFocus) status.textContent = 'Perspective overview restored.';
    });
  });

  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isFocused) {
      isFocused = false;
      setFocus();
      status.textContent = 'Perspective overview restored.';
    }
  });

  setHotspotPositions();
  updateFeature('companion', false);
}
