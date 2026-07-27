const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_CONTENT_LENGTH = 1200;
const ALLOWED_HISTORY_ROLES = new Set(['user', 'assistant']);

class ChatRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ChatRequestError';
    this.status = 400;
  }
}

function normalizeContent(value, label, maxLength) {
  if (typeof value !== 'string') {
    throw new ChatRequestError(`${label} must be text.`);
  }

  const content = value.trim();
  if (!content) {
    throw new ChatRequestError(`${label} cannot be empty.`);
  }
  if (content.length > maxLength) {
    throw new ChatRequestError(`${label} is too long.`);
  }
  return content;
}

function normalizeChatRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ChatRequestError('Please send a valid chat request.');
  }

  const message = normalizeContent(body.message, 'Message', MAX_MESSAGE_LENGTH);
  if (body.history !== undefined && !Array.isArray(body.history)) {
    throw new ChatRequestError('Conversation history must be a list.');
  }

  const history = (body.history || []).map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new ChatRequestError('Conversation history contains an invalid message.');
    }
    if (!ALLOWED_HISTORY_ROLES.has(entry.role)) {
      throw new ChatRequestError('Conversation history contains an invalid role.');
    }
    return {
      role: entry.role,
      content: normalizeContent(entry.content, 'History message', MAX_HISTORY_CONTENT_LENGTH),
    };
  }).slice(-MAX_HISTORY_MESSAGES);

  return { message, history };
}

function buildKnowledgeContext(entries) {
  if (!Array.isArray(entries)) return 'No public HoneySleep knowledge is currently available.';

  const context = entries
    .filter(entry => entry && typeof entry === 'object')
    .map(entry => [
      `Topic: ${String(entry.topic || 'general').trim()}`,
      `Question: ${String(entry.question || '').trim()}`,
      `Answer: ${String(entry.answer || '').trim()}`,
    ].join('\n'))
    .join('\n\n');

  return context || 'No public HoneySleep knowledge is currently available.';
}

function buildConversationMessages(systemPrompt, history, message) {
  return [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: message },
  ];
}

module.exports = {
  ChatRequestError,
  MAX_MESSAGE_LENGTH,
  MAX_HISTORY_MESSAGES,
  MAX_HISTORY_CONTENT_LENGTH,
  normalizeChatRequest,
  buildKnowledgeContext,
  buildConversationMessages,
};
