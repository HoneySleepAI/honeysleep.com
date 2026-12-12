(() => {
  const page = document.querySelector('.legal-page');
  if (!page) return;

  const embedded = new URLSearchParams(location.search).get('embed') === '1';
  const requestedLocale = new URLSearchParams(location.search).get('lang') || '';
  const isChinese = /^zh(?:[-_]|$)/i.test(requestedLocale)
    || (!requestedLocale && document.documentElement.lang === 'zh-CN');
  document.documentElement.lang = isChinese ? 'zh-CN' : 'en';
  document.documentElement.classList.toggle('is-zh', isChinese);
  const activeLocale = isChinese ? 'zh' : 'en';
  const inactiveLocale = isChinese ? 'en' : 'zh';
  const otherPage = page.dataset.legalPage === 'privacy' ? './user-agreement.html' : './privacy-policy.html';
  const copy = {
    en: {
      title: page.dataset.legalPage === 'privacy' ? 'Privacy Policy' : 'User Agreement',
      toc: 'On this page',
      other: page.dataset.legalPage === 'privacy' ? 'User Agreement' : 'Privacy Policy',
      related: 'Related policy',
      mobile: 'Contents',
    },
    zh: {
      title: page.dataset.legalPage === 'privacy' ? '隐私政策' : '用户协议',
      toc: '本页内容',
      other: page.dataset.legalPage === 'privacy' ? '用户协议' : '隐私政策',
      related: '相关政策',
      mobile: '目录',
    },
  }[activeLocale];

  document.querySelectorAll('[data-en][data-zh]').forEach((element) => {
    element.textContent = element.dataset[activeLocale];
  });

  const title = document.querySelector('h1')?.textContent.trim() || copy.title;
  document.title = `${title} | HoneySleep`;
  const description = document.querySelector(`.legal-locale[data-legal-locale="${activeLocale}"] section p`)?.textContent.trim();
  if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description || '');

  const activeRoot = document.querySelector(`.legal-locale[data-legal-locale="${activeLocale}"]`);
  const inactiveRoot = document.querySelector(`.legal-locale[data-legal-locale="${inactiveLocale}"]`);
  if (!activeRoot || !inactiveRoot) return;

  activeRoot.hidden = false;
  inactiveRoot.hidden = true;
  inactiveRoot.setAttribute('aria-hidden', 'true');
  activeRoot.removeAttribute('aria-hidden');

  const sections = [...activeRoot.querySelectorAll('.legal-section[id]')];
  const links = sections.map((section) => {
    const anchor = document.createElement('a');
    anchor.href = `#${section.id}`;
    anchor.textContent = section.querySelector('h2')?.textContent.trim() || section.id;
    return anchor;
  });

  const createSwitch = () => {
    const container = document.createElement('div');
    container.className = 'legal-switch';
    const heading = document.createElement('p');
    heading.className = 'legal-toc-heading';
    heading.textContent = copy.related;
    const anchor = document.createElement('a');
    anchor.href = otherPage;
    const label = document.createElement('span');
    label.textContent = copy.other;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    anchor.append(label, arrow);
    container.append(heading, anchor);
    return container;
  };

  const desktop = embedded ? null : document.querySelector('[data-legal-toc="desktop"]');
  if (desktop) {
    const heading = document.createElement('p');
    heading.className = 'legal-toc-heading';
    heading.textContent = copy.toc;
    const nav = document.createElement('nav');
    nav.className = 'legal-toc';
    nav.setAttribute('aria-label', copy.toc);
    links.forEach((link) => nav.appendChild(link));
    desktop.replaceChildren(heading, nav, createSwitch());
  }

  const mobile = embedded ? null : document.querySelector('[data-legal-toc="mobile"]');
  if (mobile) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = `${title} · ${copy.mobile}`;
    const nav = document.createElement('nav');
    nav.className = 'legal-toc';
    nav.setAttribute('aria-label', copy.toc);
    links.forEach((link) => {
      const clone = link.cloneNode(true);
      clone.addEventListener('click', () => { details.open = false; });
      nav.appendChild(clone);
    });
    details.append(summary, nav, createSwitch());
    mobile.replaceChildren(details);
  }

  const localizeHash = () => {
    if (!location.hash) return;
    const rawId = decodeURIComponent(location.hash.slice(1));
    const localizedId = rawId.endsWith('-zh') ? rawId.slice(0, -3) : rawId;
    const target = sections.find((section) => section.id === localizedId || section.id === `${localizedId}-zh`);
    if (target) history.replaceState(null, '', `#${target.id}`);
  };

  localizeHash();
  document.querySelectorAll('a[href^="./"], a[href^="#"]').forEach((link) => {
    const href = link.getAttribute('href');
    if (href?.startsWith('#')) return;
    try {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('.html')) return;
      url.searchParams.set('lang', isChinese ? 'zh-CN' : 'en');
      if (embedded && /\/(?:privacy-policy|user-agreement)\.html$/.test(url.pathname)) url.searchParams.set('embed', '1');
      link.href = `${url.pathname}${url.search}${url.hash}`;
    } catch (_) {
      // Keep the original destination when a link cannot be parsed.
    }
  });

  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());

  if (!embedded && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
      const current = sections.find((section) => visible.has(section));
      links.forEach((link) => {
        if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -66% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }
})();
