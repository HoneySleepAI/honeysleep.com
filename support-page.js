(() => {
  const root = document.querySelector('[data-support-search]');
  if (!root) return;

  const input = root.querySelector('#supportSearchInput');
  const clearButton = root.querySelector('[data-support-search-clear]');
  const results = root.querySelector('[data-support-search-results]');
  const popularQueries = root.querySelectorAll('[data-support-query]');
  const navToggle = document.querySelector('.support-nav-toggle');
  const nav = document.getElementById('supportNav');

  const FALLBACK_ENTRIES = [
    {
      topic: 'setup',
      keywords: ['setup', 'install', 'cover', 'hub', 'companion'],
      question: 'How do I set up HoneySleep?',
      answer: 'Fit the cover over your mattress, connect it to the hub, then place the companion on your nightstand. It pairs automatically. No tools or app are needed.',
    },
    {
      topic: 'shipping',
      keywords: ['shipping', 'track', 'delivery', 'order'],
      question: 'When will my order ship?',
      answer: 'Private preview orders ship within 4 to 6 weeks. We email your tracking number as soon as the order leaves our facility.',
    },
    {
      topic: 'returns',
      keywords: ['return', 'refund', 'trial', 'label'],
      question: 'How do I start a return?',
      answer: 'Email support@honeysleep.com with your order number. We send a prepaid label within one business day. There is no restocking fee.',
    },
    {
      topic: 'warranty',
      keywords: ['warranty', 'claim', 'coverage', 'defect'],
      question: 'What does the warranty cover?',
      answer: 'The cover, hub, companion, cables, and power adapter are covered against defects for two years from delivery.',
    },
  ];

  const TOPIC_ROUTES = {
    setup: ['./support-setup.html', 'Open setup guide'],
    care: ['./support-setup.html#cleaning', 'Open care guide'],
    compatibility: ['./support-setup.html#compatibility', 'Open setup guide'],
    technical: ['./support-setup.html', 'Open setup guide'],
    shipping: ['./support-shipping.html', 'Open shipping guide'],
    returns: ['./support-returns.html', 'Open returns guide'],
    warranty: ['./support-warranty.html', 'Open warranty guide'],
    privacy: ['./support-warranty.html#privacy', 'Open privacy policy'],
    billing: ['./support-warranty.html#hsa-fsa', 'Open policy guide'],
    pricing: ['./product.html', 'Open product details'],
    product: ['./product.html', 'Open product details'],
    features: ['./product.html', 'Open product details'],
    brand: ['./about.html', 'Open brand page'],
    support: ['mailto:support@honeysleep.com?subject=HoneySleep%20support', 'Email support'],
  };

  let entries = FALLBACK_ENTRIES;
  let renderedEntries = [];

  const normalize = (value) => String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const scoreEntry = (entry, query) => {
    const normalizedQuery = normalize(query);
    const tokens = normalizedQuery.split(' ').filter((token) => token.length > 1);
    const question = normalize(entry.question);
    const keywords = normalize((entry.keywords || []).join(' '));
    const searchable = `${question} ${keywords} ${normalize(entry.topic)}`;
    let score = question.includes(normalizedQuery) ? 12 : 0;

    tokens.forEach((token) => {
      if (question.includes(token)) score += 4;
      if (keywords.includes(token)) score += 3;
      if (searchable.includes(token)) score += 1;
    });

    return score;
  };

  const routeFor = (topic) => TOPIC_ROUTES[topic] || ['./support.html#concierge', 'Ask the concierge'];

  const focusChat = (query) => {
    const assistant = document.getElementById('concierge');
    const chatInput = document.querySelector('[data-chat-mode="embedded"] [data-chat-input]');
    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    if (chatInput) chatInput.value = query;
    assistant?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => chatInput?.focus(), 350);
  };

  const renderEmpty = (query) => {
    results.replaceChildren();
    const empty = document.createElement('div');
    const copy = document.createElement('p');
    const askButton = document.createElement('button');
    empty.className = 'support-search-result support-search-result--empty';
    copy.textContent = `No quick answer for “${query}”.`;
    askButton.type = 'button';
    askButton.textContent = 'Ask the concierge instead';
    askButton.addEventListener('click', () => focusChat(query));
    empty.append(copy, askButton);
    results.appendChild(empty);
  };

  const renderResult = (entry) => {
    const item = document.createElement('details');
    const summary = document.createElement('summary');
    const topic = document.createElement('span');
    const question = document.createElement('strong');
    const arrow = document.createElement('span');
    const answer = document.createElement('div');
    const copy = document.createElement('p');
    const guide = document.createElement('a');
    const [href, label] = routeFor(entry.topic);

    item.className = 'support-search-result';
    summary.className = 'support-search-result__summary';
    topic.className = 'support-search-result__kind';
    topic.textContent = entry.topic || 'Help';
    question.textContent = entry.question;
    arrow.className = 'support-search-result__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '+';
    answer.className = 'support-search-result__answer';
    copy.textContent = entry.answer;
    guide.href = href;
    guide.textContent = `${label} →`;
    answer.append(copy, guide);
    summary.append(topic, question, arrow);
    item.append(summary, answer);
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      results.querySelectorAll('details[open]').forEach((openItem) => {
        if (openItem !== item) openItem.open = false;
      });
    });
    return item;
  };

  const search = (query) => {
    const normalizedQuery = normalize(query);
    clearButton.hidden = !normalizedQuery;

    if (normalizedQuery.length < 2) {
      renderedEntries = [];
      results.hidden = true;
      results.replaceChildren();
      input.setAttribute('aria-expanded', 'false');
      return;
    }

    renderedEntries = entries
      .map((entry) => ({ entry, score: scoreEntry(entry, normalizedQuery) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(({ entry }) => entry);

    results.replaceChildren();
    if (renderedEntries.length) {
      renderedEntries.forEach((entry) => results.appendChild(renderResult(entry)));
    } else {
      renderEmpty(query.trim());
    }
    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  root.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!renderedEntries.length) {
      focusChat(input.value.trim());
      return;
    }
    const firstResult = results.querySelector('details');
    firstResult.open = true;
    firstResult.querySelector('summary')?.focus();
  });

  input.addEventListener('input', () => search(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' && !results.hidden) {
      event.preventDefault();
      results.querySelector('summary, button')?.focus();
    }
    if (event.key === 'Escape') {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
    }
  });

  clearButton.addEventListener('click', () => {
    input.value = '';
    search('');
    input.focus();
  });

  popularQueries.forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.supportQuery;
      search(input.value);
      input.focus();
    });
  });

  navToggle?.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    navToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav?.classList.toggle('is-open', !open);
  });

  nav?.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    navToggle?.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  });

  fetch('./knowledge.json')
    .then((response) => {
      if (!response.ok) throw new Error('Knowledge request failed');
      return response.json();
    })
    .then((knowledge) => {
      if (Array.isArray(knowledge) && knowledge.length) entries = knowledge;
      if (input.value.trim()) search(input.value);
    })
    .catch(() => {});
})();
