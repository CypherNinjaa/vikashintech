import { EmailMessage } from 'cloudflare:email';

const ALLOWED_ORIGINS = new Set([
  'https://vikashin.tech',
  'https://www.vikashin.tech',
  'https://cypherninjaa.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const TO_EMAIL = 'vikashkelly@gmail.com';
const FROM_EMAIL = 'portfolio@vikashin.tech';

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : 'https://vikashin.tech';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request) },
  });
}

const cleanHeader = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim();

function buildMime({ from, to, replyTo, subject, body }) {
  const id = `<${crypto.randomUUID()}@vikashin.tech>`;
  const date = new Date().toUTCString();
  return [
    `From: Vikashintech Portfolio <${from}>`,
    `To: Bikash Kumar <${to}>`,
    `Reply-To: ${cleanHeader(replyTo)}`,
    `Subject: ${cleanHeader(subject)}`,
    `Date: ${date}`,
    `Message-ID: ${id}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    body,
    '',
  ].join('\r\n');
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }
    if (request.method === 'GET') {
      return json({ ok: true, service: 'vikashintech-contact' }, 200, request);
    }
    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Method not allowed' }, 405, request);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ ok: false, error: 'Invalid JSON payload.' }, 400, request);
    }

    // Silent honeypot trap for bots
    if (payload.company) {
      return json({ ok: true }, 200, request);
    }

    const email = cleanHeader(payload.email);
    const message = String(payload.message || '').trim().slice(0, 3000);
    const name = cleanHeader(payload.name || '').slice(0, 120);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return json({ ok: false, error: 'Enter a valid email address so Vikash can reply.' }, 400, request);
    }

    const meta = {
      country: request.cf?.country || 'unknown',
      city: request.cf?.city || '',
      origin: request.headers.get('Origin') || 'direct',
    };

    const body = [
      'New portfolio inquiry from vikashin.tech',
      '----------------------------------------',
      `From: ${name ? `${name} <${email}>` : email}`,
      `Origin: ${meta.origin} (${[meta.city, meta.country].filter(Boolean).join(', ')})`,
      '',
      message || '(Quick hello from the contact pill — reply directly to start a conversation.)',
    ].join('\r\n');

    const raw = buildMime({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: name ? `Portfolio inquiry from ${name}` : `Portfolio inquiry from ${email}`,
      body,
    });

    try {
      const msg = new EmailMessage(FROM_EMAIL, TO_EMAIL, raw);
      await env.CONTACT_EMAIL.send(msg);
      console.log(JSON.stringify({ event: 'contact_sent', country: meta.country, hasMessage: Boolean(message) }));
      return json({ ok: true, message: 'Message delivered. Expect a reply within 24–48 hours.' }, 200, request);
    } catch (err) {
      console.error(JSON.stringify({ event: 'contact_error', error: err?.message || String(err) }));
      return json(
        { ok: false, error: 'Could not deliver right now. Please write directly to vikashkelly@gmail.com.' },
        502,
        request,
      );
    }
  },
};
