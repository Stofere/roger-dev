import assert from 'node:assert/strict';
import test from 'node:test';
import { email } from '../src/contact.ts';
import worker from '../worker/index.ts';

const origin = 'https://portfolio.example';
const sender = 'suggestions@portfolio.example';

function submission(fields, headers = {}, site = origin) {
  const body = new URLSearchParams(fields);
  return new Request(site + '/api/suggestions', {
    method: 'POST',
    body,
    headers: {
      origin: site,
      'cf-connecting-ip': '192.0.2.10',
      'content-length': String(body.toString().length),
      ...headers,
    },
  });
}

function bindings() {
  const sent = [];
  const env = {
    SUGGESTION_FROM: sender,
    SUGGESTION_LIMITER: { async limit() { return { success: true }; } },
    EMAIL: { async send(message) { sent.push(message); return { messageId: 'test' }; } },
  };
  return { env, sent };
}

test('the deployed Worker sends from the account subdomain and ignores forwarded host headers', async () => {
  const { env, sent } = bindings();
  delete env.SUGGESTION_FROM;
  const request = submission(
    { suggestion: 'Robot parking', from: 'other@example.com' },
    { 'x-forwarded-host': 'roger-dev.other.workers.dev' },
    'https://roger-dev.sample-account.workers.dev',
  );
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 200);
  assert.deepEqual(sent, [{
    from: 'suggestions@sample-account.workers.dev',
    to: email,
    subject: 'Article suggestion',
    text: 'Robot parking',
  }]);
});

test('an explicit sender takes precedence over the default workers.dev address', async () => {
  const { env, sent } = bindings();
  const request = submission({ suggestion: 'Maps' }, {}, 'https://roger-dev.sample-account.workers.dev');
  assert.equal((await worker.fetch(request, env)).status, 200);
  assert.equal(sent[0].from, sender);
});

test('only the production Worker URL can supply a default email sender', async () => {
  const { env, sent } = bindings();
  delete env.SUGGESTION_FROM;
  for (const site of [
    'https://roger-dev.workers.dev',
    'https://preview-roger-dev.sample-account.workers.dev',
    'https://roger-dev.-invalid.workers.dev',
    'https://roger-dev.sample-account.workers.dev:8443',
    'https://roger-dev.sample-account.workers.dev.example.com',
    'https://roger-dev.nested.sample-account.workers.dev',
    'http://roger-dev.sample-account.workers.dev',
    'http://localhost:8787',
  ]) {
    const request = submission({ suggestion: 'Maps' }, {}, site);
    assert.equal((await worker.fetch(request, env)).status, 503, site);
  }
  assert.equal(sent.length, 0);
});

test('only the idea enters the plain text body, with a fixed sender, recipient and subject', async () => {
  const { env, sent } = bindings();
  const text = 'How did the robot navigate?\nCan it turn 90°?';
  const request = submission({
    suggestion: '  ' + text + '  ',
    to: 'other@example.com',
    from: 'other@example.com',
    subject: 'ignored',
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 200);
  assert.deepEqual(sent, [{ from: sender, to: email, subject: 'Article suggestion', text }]);
  assert.ok(!(await response.text()).includes(text));
});

test('invalid, oversized and cross-origin submissions never send email', async () => {
  const { env, sent } = bindings();
  const chunked = submission({ suggestion: 'a'.repeat(16384) });
  chunked.headers.delete('content-length');
  const noOrigin = submission({ suggestion: 'Topic' });
  noOrigin.headers.delete('origin');
  for (const [request, expected] of [
    [new Request(origin + '/other'), 404],
    [new Request(origin + '/api/suggestions'), 405],
    [submission({ suggestion: 'Topic' }, { origin: 'https://other.example' }), 403],
    [noOrigin, 403],
    [submission({ suggestion: 'Topic' }, { 'content-type': 'text/plain' }), 415],
    [submission({}), 400],
    [submission({ suggestion: '  \n  ' }), 400],
    [submission([['suggestion', 'One'], ['suggestion', 'Two']]), 400],
    [submission({ suggestion: 'a'.repeat(1001) }), 400],
    [submission({ suggestion: 'a'.repeat(16384) }), 413],
    [chunked, 413],
  ]) {
    const response = await worker.fetch(request, env);
    assert.equal(response.status, expected);
  }
  assert.equal(sent.length, 0);
});

test('a full textarea with browser line breaks fits the message limit', async () => {
  const { env, sent } = bindings();
  const idea = 'a'.repeat(998) + '\r\nb';
  const response = await worker.fetch(submission({ suggestion: idea }), env);
  assert.equal(response.status, 200);
  assert.equal(sent[0].text.length, 1000);
});

test('rate limiting and missing sender configuration stop delivery', async () => {
  const { env, sent } = bindings();
  const idea = { suggestion: 'Navigation' };
  const missing = await worker.fetch(submission(idea), { ...env, SUGGESTION_FROM: undefined });
  assert.equal(missing.status, 503);
  env.SUGGESTION_LIMITER.limit = async () => ({ success: false });
  assert.equal((await worker.fetch(submission(idea), env)).status, 429);
  assert.equal(sent.length, 0);
});

test('a rejected send returns an error without exposing message or provider details', async () => {
  const { env } = bindings();
  env.EMAIL.send = async () => { throw new Error('Private provider details'); };
  const response = await worker.fetch(submission({ suggestion: 'Private suggestion' }), env);
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /private/i);
});
