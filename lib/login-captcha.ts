import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

type LoginAction = 'login_page';
type Verification = { ok: true } | { ok: false; status: 403 | 503; error: string };
const unavailable = (): Verification => ({ ok: false, status: 503, error: 'Chưa xác minh được đăng nhập. Vui lòng thử lại hoặc liên hệ CSAT.' });
const rejected = (): Verification => ({ ok: false, status: 403, error: 'Vui lòng xác minh lại trước khi đăng nhập.' });

function config() {
  const flag = process.env.TURNSTILE_LOGIN_ENABLED;
  const enabled = !!flag && flag !== 'false';
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || '';
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || '';
  let hostname = '';
  try { hostname = new URL(process.env.APP_ORIGIN || '').hostname; } catch { /* Fail closed when enabled. */ }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  const testKey = [siteKey, secret].some(key => /^[123]x0+[A-Z]+$/.test(key));
  const ready = flag === 'true' && !!siteKey && !!secret && !!hostname && (!testKey || (local && process.env.VERCEL_ENV !== 'production'));
  return { enabled, ready, siteKey, secret, hostname };
}

// Only these public values cross the server/client boundary. Never serialize the config.
export function loginCaptchaPresentation() {
  const value = config();
  return { enabled: value.enabled, siteKey: value.ready ? value.siteKey : '' };
}

export async function verifyLoginCaptcha(token: string | undefined, action: LoginAction, fetcher: typeof fetch = fetch, requestId?: string): Promise<Verification> {
  const value = config();
  if (!value.enabled) return { ok: true };
  if (!value.ready) return unavailable();
  if (!token || token.length > 2048) return rejected();
  try {
    const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: value.secret, response: token, ...(requestId ? { idempotency_key: requestId } : {}) }),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return unavailable();
    const result = await response.json();
    if (result?.success !== true || result.hostname !== value.hostname || result.action !== action) return rejected();
    const issued = Date.parse(result.challenge_ts);
    if (!Number.isFinite(issued) || Date.now() - issued > 300000 || issued - Date.now() > 60000) return rejected();
    return { ok: true };
  } catch { return unavailable(); }
}

const bindingCookie = 'csat_login_binding';
export const loginVerificationHeader = 'X-CSAT-Login-Verification';
const bindingPattern = /^[a-f0-9]{64}$/;
const proofPattern = /^v1\.([a-f0-9-]{36})\.([a-f0-9]{64})$/;
const cookieOptions = () => ({ httpOnly: true, secure: process.env.VERCEL_ENV === 'production' || process.env.APP_ORIGIN?.startsWith('https:') || false, sameSite: 'strict' as const, path: '/' });

// Purpose separation: this key is never used as a Turnstile secret or an Auth token.
function signature(binding: string, nonce: string) {
  const value = config();
  const key = createHmac('sha256', value.secret).update('csat:login-verification:key:v1').digest();
  return createHmac('sha256', key).update(JSON.stringify(['v1', value.hostname, binding, nonce])).digest('hex');
}

export async function prepareLoginVerification() {
  const jar = await cookies();
  if (!bindingPattern.test(jar.get(bindingCookie)?.value || '')) {
    // Session cookie, host-only. Do not touch Supabase refresh/access cookies.
    jar.set(bindingCookie, randomBytes(32).toString('hex'), cookieOptions());
    return false;
  }
  return true;
}

export async function issueLoginVerification(requestId: string) {
  const binding = (await cookies()).get(bindingCookie)?.value || '';
  if (!bindingPattern.test(binding)) return null;
  return `v1.${requestId}.${signature(binding, requestId)}`;
}

export async function requireLoginVerification(request: Request) {
  const value = config();
  if (!value.enabled) return { ok: true } as const;
  if (!value.ready) return unavailable();
  const proof = request.headers.get(loginVerificationHeader) || '';
  const match = proofPattern.exec(proof);
  const binding = (await cookies()).get(bindingCookie)?.value || '';
  if (match && bindingPattern.test(binding)) {
    const expected = signature(binding, match[1]);
    if (timingSafeEqual(Buffer.from(match[2], 'hex'), Buffer.from(expected, 'hex'))) return { ok: true } as const;
  }
  return { ...rejected(), code: 'LOGIN_VERIFICATION_REQUIRED' };
}

export async function clearLoginVerification() {
  (await cookies()).set(bindingCookie, '', { ...cookieOptions(), maxAge: 0 });
}
