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

  const mattressSize = cleanString(payload.mattressSize);
  if (!PRODUCT_VALUES.mattressSize.has(mattressSize)) {
    throw new WaitlistRequestError('Invalid mattressSize', 'mattressSize');
  }
  normalized.mattressSize = mattressSize;

  for (const [field, allowed] of Object.entries(PRODUCT_VALUES).filter(([name]) => name !== 'mattressSize')) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === '') continue;
    if (field === 'sleepProblem' && Array.isArray(payload[field])) {
      const values = payload[field].map(cleanString).filter(Boolean);
      const uniqueValues = [...new Set(values)];
      if (values.length < 1 || values.length > 3 || uniqueValues.length !== values.length || values.some((value) => !allowed.has(value))) {
        throw new WaitlistRequestError(`Invalid ${field}`, field);
      }
      normalized[field] = uniqueValues;
      continue;
    }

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
    if (request.sleepProblem !== undefined) {
      fields['Sleep Problem'] = Array.isArray(request.sleepProblem)
        ? request.sleepProblem.join(', ')
        : request.sleepProblem;
    }
    if (request.purchaseTiming !== undefined) fields['Purchase Timing'] = request.purchaseTiming;
  }

  return fields;
}

module.exports = {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
};
