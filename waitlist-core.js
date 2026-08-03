class WaitlistRequestError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'WaitlistRequestError';
    this.field = field;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PRODUCT_VALUES = Object.freeze({
  mattressSize: new Set(['queen', 'king', 'california-king', 'not-sure']),
  sleepProblem: new Set(['temperature', 'partner-temperature', 'sleep-tracking', 'bedroom-devices', 'other']),
  purchaseTiming: new Set(['within-3-months', '3-6-months', '6-12-months', 'researching']),
});

const cleanString = (value) => typeof value === 'string' ? value.trim() : '';

function normalizeWaitlistRequest(payload = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) payload = {};

  const email = cleanString(payload.email).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new WaitlistRequestError('Invalid email', 'email');
  }

  const source = cleanString(payload.source) || 'Unknown';
  const normalized = { email, source };
  if (source !== 'Product') return normalized;

  for (const [field, allowed] of Object.entries(PRODUCT_VALUES)) {
    const value = cleanString(payload[field]);
    if (!allowed.has(value)) {
      throw new WaitlistRequestError(`Invalid ${field}`, field);
    }
    normalized[field] = value;
  }

  return normalized;
}

function buildWaitlistFields(request, timestamp) {
  const fields = {
    Email: request.email,
    Timestamp: timestamp,
    Source: request.source,
  };

  if (request.source === 'Product') {
    fields['Mattress Size'] = request.mattressSize;
    fields['Sleep Problem'] = request.sleepProblem;
    fields['Purchase Timing'] = request.purchaseTiming;
  }

  return fields;
}

module.exports = {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
};
