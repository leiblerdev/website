// Password gate for Vercel preview deployments (staging and other branches).
// Production (main → leibler.ai) is never gated: VERCEL_ENV is "production" there.
// The repo is public, so only the SHA-256 of the password lives here, never the password.
// To change the password: printf %s 'new-password' | shasum -a 256, and paste the hash below.

export const config = { matcher: '/:path*' };

const PASSWORD_SHA256 = 'f3c940a135e7512f84fbf61df10bea91ee09531c3c5127169088264decadeba9';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default async function middleware(request) {
  if (process.env.VERCEL_ENV === 'production') return;

  const auth = request.headers.get('authorization') || '';
  if (auth.startsWith('Basic ')) {
    try {
      const decoded = atob(auth.slice(6));
      const password = decoded.slice(decoded.indexOf(':') + 1); // any username works
      if ((await sha256(password)) === PASSWORD_SHA256) return;
    } catch {}
  }

  return new Response('Password required for the leibler staging site.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="leibler staging", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
