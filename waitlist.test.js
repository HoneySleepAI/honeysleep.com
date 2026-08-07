const assert = require('node:assert/strict');
const test = require('node:test');

const {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
} = require('./waitlist-core');

test('email-only waitlists normalize email and preserve their source', () => {
  assert.deepEqual(
    normalizeWaitlistRequest({ email: ' Person@Example.com ', source: 'Blogs' }),
    { email: 'person@example.com', source: 'Blogs' },
  );
});

test('malformed non-object payloads produce a typed email error', () => {
  for (const payload of [null, [], 'person@example.com', 42, true]) {
    assert.throws(
      () => normalizeWaitlistRequest(payload),
      (error) => error instanceof WaitlistRequestError
        && error.message === 'Invalid email'
        && error.field === 'email',
    );
  }
});

test('Product waitlists require a mattress size', () => {
  assert.throws(
    () => normalizeWaitlistRequest({ email: 'person@example.com', source: 'Product' }),
    (error) => error instanceof WaitlistRequestError && error.field === 'mattressSize',
  );
});

test('Product waitlists accept the reduced mattress-size and email contract', () => {
  const request = normalizeWaitlistRequest({
    email: 'person@example.com',
    source: 'Product',
    mattressSize: 'queen',
  });

  assert.deepEqual(request, {
    email: 'person@example.com',
    source: 'Product',
    mattressSize: 'queen',
  });
  assert.deepEqual(buildWaitlistFields(request, '2026/8/3 12:00:00'), {
    Email: 'person@example.com',
    Timestamp: '2026/8/3 12:00:00',
    Source: 'Product',
    'Mattress Size': 'queen',
  });
});

test('Product waitlists normalize email and preserve approved qualification values', () => {
  assert.deepEqual(
    normalizeWaitlistRequest({
      email: ' Person@Example.com ',
      source: 'Product',
      mattressSize: 'king',
      sleepProblem: 'partner-temperature',
      purchaseTiming: 'within-3-months',
    }),
    {
      email: 'person@example.com',
      source: 'Product',
      mattressSize: 'king',
      sleepProblem: 'partner-temperature',
      purchaseTiming: 'within-3-months',
    },
  );
});

test('Product waitlists accept up to three sleep concerns and store them together', () => {
  const request = normalizeWaitlistRequest({
    email: 'person@example.com',
    source: 'Product',
    mattressSize: 'king',
    sleepProblem: ['temperature', 'partner-temperature', 'sleep-tracking'],
    purchaseTiming: 'within-3-months',
  });

  assert.deepEqual(request.sleepProblem, ['temperature', 'partner-temperature', 'sleep-tracking']);
  assert.equal(buildWaitlistFields(request, '2026/8/3 12:00:00')['Sleep Problem'], 'temperature, partner-temperature, sleep-tracking');
});

test('Product waitlists reject more than three sleep concerns', () => {
  assert.throws(
    () => normalizeWaitlistRequest({
      email: 'person@example.com',
      source: 'Product',
      mattressSize: 'queen',
      sleepProblem: ['temperature', 'partner-temperature', 'sleep-tracking', 'bedroom-devices'],
      purchaseTiming: 'researching',
    }),
    (error) => error instanceof WaitlistRequestError && error.field === 'sleepProblem',
  );
});

test('Product waitlists reject unsupported qualification values by field', () => {
  const invalidRequests = [
    ['mattressSize', 'twin'],
    ['sleepProblem', 'unknown-problem'],
    ['purchaseTiming', 'tomorrow'],
  ];

  for (const [field, value] of invalidRequests) {
    const request = {
      email: 'person@example.com',
      source: 'Product',
      mattressSize: 'queen',
      sleepProblem: 'temperature',
      purchaseTiming: 'researching',
      [field]: value,
    };

    assert.throws(
      () => normalizeWaitlistRequest(request),
      (error) => error instanceof WaitlistRequestError && error.field === field,
      `${field} should identify its validation error`,
    );
  }
});

test('Feishu fields include Product qualifications only for Product waitlists', () => {
  const timestamp = '2026/8/3 12:00:00';
  const blogRequest = normalizeWaitlistRequest({ email: 'blog@example.com', source: 'Blogs' });
  const productRequest = normalizeWaitlistRequest({
    email: 'product@example.com',
    source: 'Product',
    mattressSize: 'california-king',
    sleepProblem: 'temperature',
    purchaseTiming: '3-6-months',
  });

  assert.deepEqual(buildWaitlistFields(blogRequest, timestamp), {
    Email: 'blog@example.com',
    Timestamp: timestamp,
    Source: 'Blogs',
  });
  assert.deepEqual(buildWaitlistFields(productRequest, timestamp), {
    Email: 'product@example.com',
    Timestamp: timestamp,
    Source: 'Product',
    'Mattress Size': 'california-king',
    'Sleep Problem': 'temperature',
    'Purchase Timing': '3-6-months',
  });
});
