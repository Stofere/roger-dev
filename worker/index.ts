import { email } from '../src/contact.ts';

interface Env {
  EMAIL: {
    send(message: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
  };
  SUGGESTION_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  SUGGESTION_FROM?: string; // Replaces the default workers.dev sender, for example on a custom domain
}

const MAX_BYTES = 16 * 1024;
const MAX_CHARACTERS = 1000; // Same as the textarea's maxlength

// This Worker's production URL. The captured account name is one DNS label.
const PRODUCTION_ORIGIN = /^https:\/\/roger-dev\.([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.workers\.dev$/;

// Cloudflare serves the static site first. Only requests that match no file reach this code.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname, origin } = new URL(request.url);
    if (pathname !== '/api/suggestions') return new Response('Not found.', { status: 404 });
    if (request.method !== 'POST') {
      return new Response('Method not allowed.', { status: 405, headers: { Allow: 'POST' } });
    }
    if (request.headers.get('Origin') !== origin) {
      return new Response('Please use the form on this site.', { status: 403 });
    }
    const contentType = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/x-www-form-urlencoded') {
      return new Response('Unsupported content type.', { status: 415 });
    }

    const body = await readBody(request);
    if (body === undefined) return new Response('The request is too large.', { status: 413 });

    const values = new URLSearchParams(body).getAll('suggestion');
    // Browsers send line breaks as two characters but count them as one in maxlength.
    const suggestion = values.length === 1 ? values[0].replaceAll('\r\n', '\n').trim() : '';
    if (!suggestion || suggestion.length > MAX_CHARACTERS) {
      return new Response('Please send one suggestion of up to 1,000 characters.', { status: 400 });
    }

    const from = env.SUGGESTION_FROM || defaultSender(origin);
    if (!from) {
      return new Response('Suggestions are not available right now.', { status: 503 });
    }

    try {
      const key = request.headers.get('CF-Connecting-IP') ?? 'unknown';
      const { success } = await env.SUGGESTION_LIMITER.limit({ key });
      if (!success) {
        return new Response('Too many suggestions. Please try again in a minute.', { status: 429 });
      }
      await env.EMAIL.send({
        from,
        to: email,
        subject: 'Article suggestion',
        text: suggestion,
      });
    } catch {
      return new Response('Your suggestion could not be sent. Please try again later.', { status: 502 });
    }
    return new Response('Thanks! Your suggestion was sent.');
  },
};

// Cloudflare lets a Worker send from its account's workers.dev subdomain.
function defaultSender(origin: string): string | undefined {
  const account = PRODUCTION_ORIGIN.exec(origin)?.[1];
  return account && `suggestions@${account}.workers.dev`;
}

// Returns undefined as soon as the body passes the limit, even without a Content-Length header.
async function readBody(request: Request): Promise<string | undefined> {
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return undefined;
  const reader = request.body?.getReader();
  if (!reader) return '';

  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    bytes += value.byteLength;
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
}
