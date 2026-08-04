(() => {
  const QUICK_ACTIONS = [
    ['Set up my cover', 'How do I set up the cover?'],
    ['Track an order', 'When will my order ship?'],
    ['Return policy', 'What is the return policy?'],
    ['Warranty coverage', 'What does the warranty cover?'],
  ];
  const FALLBACK = "Something went wrong connecting to support. Please email support@honeysleep.com and we'll get back to you within 24 hours.";

  const actionMarkup = () => QUICK_ACTIONS.map(([label, query], index) => `
    <button class="support-chat__quick-action" type="button" data-chat-query="${query}">
      <span><small>0${index + 1}</small>${label}</span><span aria-hidden="true">&rarr;</span>
    </button>`).join('');

  const createFloatingWidget = () => {
    const host = document.createElement('div');
    host.className = 'support-chat-widget';
    host.innerHTML = `
      <section class="support-chat support-chat--floating" id="honeySleepChatPanel" data-chat-root data-chat-mode="floating" hidden aria-label="HoneySleep concierge">
        <header class="support-chat__header">
          <div><span class="support-chat__status-dot" aria-hidden="true"></span><strong>HoneySleep concierge</strong><small>Online</small></div>
          <button class="support-chat__panel-close" type="button" data-chat-close aria-label="Close HoneySleep concierge">X</button>
        </header>
        <div class="support-chat__transcript" data-chat-transcript aria-live="polite">
          <div class="support-chat__welcome" data-chat-welcome>
            <p>What can we help you solve tonight?</p>
            <div class="support-chat__quick-actions">
              ${actionMarkup()}
            </div>
          </div>
        </div>
        <form class="support-chat__composer" data-chat-form>
          <label class="sr-only" for="honeySleepChatInput">Ask HoneySleep</label>
          <input id="honeySleepChatInput" data-chat-input autocomplete="off" placeholder="Ask about HoneySleep">
          <button type="submit" data-chat-send aria-label="Send message">&rarr;</button>
        </form>
      </section>
      <span class="support-chat-launcher__label" aria-hidden="true">Ask HoneySleep</span>
      <button type="button" class="support-chat-launcher" aria-expanded="false" aria-controls="honeySleepChatPanel" aria-label="Open HoneySleep concierge">?</button>`;
    document.body.appendChild(host);
    return host;
  };

  const bindChat = (root) => {
    const transcript = root.querySelector('[data-chat-transcript]');
    const form = root.querySelector('[data-chat-form]');
    const input = root.querySelector('[data-chat-input]');
    const sendButton = root.querySelector('[data-chat-send]');
    const history = [];
    let waiting = false;

    const dismissWelcome = () => {
      root.querySelector('[data-chat-welcome]')?.remove();
    };

    const appendMessage = (text, role) => {
      const message = document.createElement('div');
      const copy = document.createElement('p');
      message.className = `support-chat__message support-chat__message--${role}`;
      copy.textContent = text;
      message.appendChild(copy);
      transcript.appendChild(message);
      transcript.scrollTop = transcript.scrollHeight;
    };

    const showTyping = () => {
      const row = document.createElement('div');
      const status = document.createElement('span');
      const dots = document.createElement('span');
      row.className = 'support-chat__typing';
      row.dataset.chatTyping = '';
      status.className = 'support-chat__typing-status';
      status.textContent = 'HoneySleep is responding';
      dots.className = 'support-chat__typing-dots';
      dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = '<span></span><span></span><span></span>';
      row.append(status, dots);
      transcript.appendChild(row);
      transcript.scrollTop = transcript.scrollHeight;
    };

    const hideTyping = () => {
      transcript.querySelector('[data-chat-typing]')?.remove();
    };

    const sendMessage = async (message) => {
      const text = (typeof message === 'string' ? message : input.value).trim();
      if (!text || waiting) return;

      input.value = '';
      dismissWelcome();
      appendMessage(text, 'user');
      showTyping();
      waiting = true;
      sendButton.disabled = true;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: history.slice(-8),
            locale: document.documentElement.lang,
          }),
        });
        if (!response.ok) throw new Error('Chat request failed');

        const data = await response.json();
        const assistantReply = data.reply || "Sorry, I couldn't process that. Please try again.";
        hideTyping();
        appendMessage(data.reply || "Sorry, I couldn't process that. Please try again.", 'assistant');
        history.push(
          { role: 'user', content: text },
          { role: 'assistant', content: assistantReply },
        );
        if (history.length > 8) history.splice(0, history.length - 8);
      } catch (error) {
        hideTyping();
        appendMessage(FALLBACK, 'assistant');
      } finally {
        waiting = false;
        sendButton.disabled = false;
        input.focus();
      }
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void sendMessage();
    });

    root.addEventListener('click', (event) => {
      const action = event.target.closest('[data-chat-query]');
      if (action && root.contains(action)) void sendMessage(action.dataset.chatQuery);
    });

    return { input };
  };

  const embeddedRoot = document.querySelector('[data-chat-root][data-chat-mode="embedded"]');
  if (embeddedRoot) {
    bindChat(embeddedRoot);
    return;
  }

  const host = createFloatingWidget();
  const root = host.querySelector('[data-chat-root]');
  const launcher = host.querySelector('.support-chat-launcher');
  const closeButton = host.querySelector('[data-chat-close]');
  const { input } = bindChat(root);

  const setOpen = (open) => {
    root.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close HoneySleep concierge' : 'Open HoneySleep concierge');
    launcher.textContent = open ? 'X' : '?';
    host.classList.toggle('is-open', open);
    if (open) input.focus();
    else launcher.focus();
  };

  launcher.addEventListener('click', () => setOpen(root.hidden));
  closeButton.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !root.hidden) setOpen(false);
  });

  document.addEventListener('pointerdown', (event) => {
    if (!root.hidden && !host.contains(event.target)) setOpen(false);
  });
})();
