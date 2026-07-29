const test = require('node:test');
const assert = require('node:assert/strict');
const { createProductConsole, getNextTabIndex } = require('./landing-product-console.js');

function classList(initial = []) {
  const values = new Set(initial);
  return {
    add: (...names) => names.forEach((name) => values.add(name)),
    remove: (...names) => names.forEach((name) => values.delete(name)),
    toggle: (name, force) => force ? values.add(name) : values.delete(name),
    contains: (name) => values.has(name),
  };
}

function element(media = null) {
  const attributes = new Map();
  const listeners = new Map();
  return {
    classList: classList(),
    hidden: false,
    tabIndex: 0,
    focused: false,
    setAttribute: (name, value) => attributes.set(name, String(value)),
    getAttribute: (name) => attributes.get(name) ?? null,
    addEventListener: (type, handler) => listeners.set(type, handler),
    dispatch(type, event = {}) { listeners.get(type)?.({ preventDefault() {}, key: '', ...event }); },
    focus() { this.focused = true; },
    querySelector(selector) { return selector === 'img' ? media : null; },
  };
}

function fixture() {
  const tabs = Array.from({ length: 5 }, element);
  const panels = Array.from({ length: 5 }, element);
  const media = Array.from({ length: 5 }, element);
  const images = media.map((item) => element(item));
  const root = element();
  root.querySelectorAll = (selector) => ({
    '[data-product-console-tab]': tabs,
    '[data-product-console-panel]': panels,
    '[data-product-console-image]': images,
  })[selector] ?? [];
  return { root, tabs, panels, images, media };
}

test('getNextTabIndex supports arrows, Home, and End', () => {
  assert.equal(getNextTabIndex('ArrowRight', 4, 5), 0);
  assert.equal(getNextTabIndex('ArrowLeft', 0, 5), 4);
  assert.equal(getNextTabIndex('Home', 3, 5), 0);
  assert.equal(getNextTabIndex('End', 1, 5), 4);
  assert.equal(getNextTabIndex('Enter', 2, 5), 2);
});

test('clicking a tab updates tabs, panels, and images', () => {
  const { root, tabs, panels, images } = fixture();
  const controller = createProductConsole(root);

  assert.ok(controller);
  tabs[2].dispatch('click');
  assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[0].getAttribute('aria-selected'), 'false');
  assert.equal(panels[2].hidden, false);
  assert.equal(panels[0].hidden, true);
  assert.equal(images[2].getAttribute('aria-hidden'), 'false');
  assert.equal(images[0].getAttribute('aria-hidden'), 'true');
});

test('arrow navigation selects and focuses the next tab', () => {
  const { root, tabs } = fixture();
  createProductConsole(root);
  tabs[0].dispatch('keydown', { key: 'ArrowRight' });
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[1].focused, true);
});

test('a failed active image keeps its copy and falls back to the default visual', () => {
  const { root, tabs, panels, images, media } = fixture();
  createProductConsole(root);

  tabs[3].dispatch('click');
  media[3].dispatch('error');

  assert.equal(tabs[3].getAttribute('aria-selected'), 'true');
  assert.equal(panels[3].hidden, false);
  assert.equal(images[0].getAttribute('aria-hidden'), 'false');
  assert.equal(images[3].getAttribute('aria-hidden'), 'true');
  assert.equal(images[3].classList.contains('is-image-failed'), true);
});

test('missing roots fail safely', () => {
  assert.equal(createProductConsole(null), null);
});
