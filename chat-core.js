const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_CONTENT_LENGTH = 1200;
const ALLOWED_HISTORY_ROLES = new Set(['user', 'assistant']);
const SEARCH_STOP_WORDS = new Set([
  'a', 'an', 'are', 'do', 'does', 'how', 'i', 'is', 'my', 'of', 'on', 'the',
  'this', 'to', 'what', 'when', 'will', 'with', 'work', 'you', 'your',
]);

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

  const locale = /^zh(?:[-_]|$)/i.test(String(body.locale || '').trim()) ? 'zh-CN' : 'en';

  return { message, history, locale };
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

function normalizeSearchText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function rankKnowledgeEntries(entries, query, limit = 5) {
  if (!Array.isArray(entries)) return [];

  const normalizedQuery = normalizeSearchText(query);
  const tokens = normalizedQuery
    .split(' ')
    .filter(token => token.length > 1 && !SEARCH_STOP_WORDS.has(token));
  if (!tokens.length) return [];

  return entries
    .map((entry, index) => {
      const question = normalizeSearchText(entry?.question);
      const topic = normalizeSearchText(entry?.topic);
      const keywords = (entry?.keywords || []).map(normalizeSearchText).filter(Boolean);
      const questionWords = new Set(question.split(' '));
      const topicWords = new Set(topic.split(' '));
      let score = question.includes(normalizedQuery) ? 12 : 0;

      tokens.forEach((token) => {
        if (questionWords.has(token)) score += 4;
        if (topicWords.has(token)) score += 1;
        if (keywords.includes(token)) score += 6;
        else if (token.length >= 4 && keywords.some(keyword => (
          keyword.length >= 4 && (keyword.includes(token) || token.includes(keyword))
        ))) score += 3;
      });

      return { entry, index, score };
    })
    .filter(({ entry, score }) => entry && score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ entry }) => entry);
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
  rankKnowledgeEntries,
};
