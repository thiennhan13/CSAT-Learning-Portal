import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isSameOrigin } from '@/lib/parents';
import { createAdminClient } from '@/lib/supabase/service';
import { authAttemptKeys, readLoginBody } from '@/lib/login-security';
import { issueLoginVerification, loginCaptchaPresentation, prepareLoginVerification, requireLoginVerification, verifyLoginCaptcha } from '@/lib/login-captcha';

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }).strict(),
  z.object({ action: z.literal('verify'), captchaToken: z.string().min(1).max(2048), requestId: z.uuid() }).strict(),
]);
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie, X-CSAT-Login-Verification', ...(status === 429 ? { 'Retry-After': '900' } : {}) } });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return reply({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  const input = schema.safeParse(await readLoginBody(request));
  if (!input.success) return reply({ error: 'Yêu cầu xác minh không hợp lệ.' }, 422);
  try {
    const presentation = loginCaptchaPresentation();
    if (!presentation.enabled) return reply({ verified: true });
    if (!presentation.siteKey) return reply({ error: 'Chưa cấu hình được xác minh. Vui lòng liên hệ CSAT.', code: 'CSAT-CONFIG' }, 503);
    if (input.data.action === 'status') {
      const result = await requireLoginVerification(request);
      await prepareLoginVerification();
      return reply({ verified: result.ok });
    }
    // Require the bootstrap cookie before consuming the single-use Cloudflare token.
    if (!await issueLoginVerification(input.data.requestId)) return reply({ error: 'Trình duyệt chưa lưu được cookie xác minh. Vui lòng cho phép cookie và thử lại.', code: 'CSAT-COOKIE' }, 409);
    const keys = authAttemptKeys(request, 'login-verification');
    const budget = await createAdminClient().rpc('consume_auth_attempt', { ...keys, p_identity: keys.p_source });
    if (budget.error) return reply({ error: 'Chưa xác nhận được. Vui lòng thử lại.', code: 'CSAT-SERVER' }, 503);
    if (!budget.data) return reply({ error: 'Vui lòng chờ 15 phút trước khi thử lại.', code: 'CSAT-LIMIT' }, 429);
    const result = await verifyLoginCaptcha(input.data.captchaToken, 'login_page', fetch, input.data.requestId);
    if (!result.ok) {
      // Only safe metadata; never log request bodies, tokens, cookies or provider payloads.
      console.warn('[CSAT login verification]', { requestId: input.data.requestId, code: result.status === 503 ? 'CSAT-SITEVERIFY' : 'CSAT-REJECTED' });
      return reply({ error: result.error, code: result.status === 503 ? 'CSAT-SITEVERIFY' : 'CSAT-REJECTED' }, result.status);
    }
    return reply({ verified: true, proof: await issueLoginVerification(input.data.requestId) });
  } catch { return reply({ error: 'Chưa xác nhận được. Vui lòng thử lại.', code: 'CSAT-SERVER' }, 503); }
}
