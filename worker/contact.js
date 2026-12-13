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
    headers: {
      'Content-Type': 'application/json',
      'X-Robots-Tag': 'noindex, nofollow',
      ...corsHeaders(request),
    },
  });
}

const cleanHeader = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim();

function buildMime({ from, to, replyTo, subject, textBody, htmlBody }) {
  const id = `<${crypto.randomUUID()}@vikashin.tech>`;
  const date = new Date().toUTCString();
  const boundary = `b_${crypto.randomUUID().replace(/-/g, '')}`;
  const headers = [
    `From: Vikashintech Portfolio <${from}>`,
    `To: Bikash Kumar <${to}>`,
  ];
  // Avoid setting Reply-To identical to To (triggers spoofing heuristics on self-tests)
  if (replyTo && replyTo.toLowerCase() !== to.toLowerCase()) {
    headers.push(`Reply-To: ${cleanHeader(replyTo)}`);
  }
  headers.push(
    `Subject: ${cleanHeader(subject)}`,
    `Date: ${date}`,
    `Message-ID: ${id}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    textBody,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    htmlBody,
    '',
    `--${boundary}--`,
    '',
  );
  return headers.join('\r\n');
}

const escapeHtml = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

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

    const origin = request.headers.get('Origin') || '';
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json({ ok: false, error: 'Origin not allowed.' }, 403, request);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ ok: false, error: 'Invalid request.' }, 400, request);
    }

    // Silent honeypot trap for bots
    if (payload.company) {
      return json({ ok: true, message: 'Thanks! Got your email — I’ll get back to you soon.' }, 200, request);
    }

    const email = cleanHeader(payload.email);
    const message = String(payload.message || '').trim().slice(0, 3000);
    const name = cleanHeader(payload.name || '').slice(0, 120);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return json({ ok: false, error: 'Please enter a valid email address.' }, 400, request);
    }

    const location = [request.cf?.city, request.cf?.country].filter(Boolean).join(', ');
    const timeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

    const textBody = [
      'Hi Bikash,',
      '',
      `Someone left their email on vikashin.tech and wants to connect:`,
      '',
      `Email: ${email}`,
      ...(name ? [`Name: ${name}`] : []),
      ...(message ? ['', 'Note:', message] : []),
      '',
      `Sent on ${timeStr} IST${location ? ` (${location})` : ''}.`,
      'Simply reply to this message to start a conversation.',
    ].join('\r\n');

    const htmlBody = `<!doctype html>
<html>
  <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18233a;line-height:1.6;margin:0;padding:24px;background:#f7f8fb;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e6eaf2;border-radius:14px;padding:24px;">
      <p style="margin:0 0 12px;font-size:15px;">Hi Bikash,</p>
      <p style="margin:0 0 16px;font-size:15px;">Someone wants to get in touch from <strong>vikashin.tech</strong>:</p>
      <p style="margin:0 0 16px;padding:12px 14px;background:#f2f5fa;border-radius:10px;font-size:15px;">
        <strong>Email:</strong> <a href="mailto:${escapeHtml(email)}" style="color:#18233a;">${escapeHtml(email)}</a>
      </p>
      ${message ? `<p style="margin:0 0 16px;font-size:14px;white-space:pre-wrap;">${escapeHtml(message)}</p>` : ''}
      <p style="margin:0;font-size:12px;color:#5a667d;">Received ${escapeHtml(timeStr)} IST${location ? ` · ${escapeHtml(location)}` : ''}</p>
    </div>
  </body>
</html>`;

    const raw = buildMime({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `New contact from vikashin.tech — ${email}`,
      textBody,
      htmlBody,
    });

    try {
      const msg = new EmailMessage(FROM_EMAIL, TO_EMAIL, raw);
      await env.CONTACT_EMAIL.send(msg);
      console.log(JSON.stringify({ event: 'contact_sent', country: request.cf?.country || 'unknown' }));
      return json({ ok: true, message: 'Thanks! Got your email — I’ll get back to you soon.' }, 200, request);
    } catch (err) {
      console.error(JSON.stringify({ event: 'contact_error', error: err?.message || String(err) }));
      return json(
        { ok: false, error: 'Something went wrong. Please email vikashkelly@gmail.com directly.' },
        502,
        request,
      );
    }
  },
};
