'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { officialLoginUrl } from '@/lib/auth-routing';

export type LoginCaptchaConfig = { enabled: boolean; siteKey: string };
type Turnstile = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: Turnstile } }
let scriptPromise: Promise<Turnstile> | undefined;

function loadTurnstile() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(fail, 12000);
    function fail() {
      window.clearTimeout(timer); script.remove(); scriptPromise = undefined;
      reject(new Error('Verification unavailable'));
    }
    function ready() {
      const api = window.turnstile;
      if (!api) { fail(); return; }
      // The script load event already guarantees the API is available.
      // Turnstile.ready() rejects scripts loaded with async/defer.
      window.clearTimeout(timer); resolve(api);
    }
    if (window.turnstile) { ready(); return; }
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true; script.defer = true; script.onload = ready; script.onerror = fail;
    document.head.append(script);
  });
  return scriptPromise;
}

export function LoginCaptcha({ siteKey, action, onToken }: {
  siteKey: string; action: 'login_page'; onToken: (token: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState('Đang tải xác minh bảo mật…');
  const [failed, setFailed] = useState(false);
  const [supportCode, setSupportCode] = useState('');
  useEffect(() => {
    let disposed = false, widget: string | undefined, api: Turnstile | undefined;
    let observer: ResizeObserver | undefined;
    let size: 'compact' | 'flexible' | undefined;
    const loggedCodes = new Set<string>();
    onToken('');
    setFailed(false);
    setSupportCode('');
    setMessage('Đang tải xác minh bảo mật…');
    const fail = (code: string) => {
      if (disposed) return;
      onToken(''); setFailed(true);
      setSupportCode(code);
      setMessage(`Chưa xác minh được. Vui lòng thử lại hoặc gửi mã hỗ trợ ${code} cho CSAT.`);
      if (!loggedCodes.has(code)) {
        // Only allowlisted codes reach this logger; never log callback payloads or credentials.
        console.warn('[CSAT Turnstile]', { code, action });
        loggedCodes.add(code);
      }
    };
    if (!siteKey) fail('CSAT-CONFIG');
    else loadTurnstile().then(value => {
      if (disposed || !container.current) return;
      api = value;
      const render = () => {
        if (disposed || !container.current || !api) return;
        const nextSize = container.current.clientWidth < 300 ? 'compact' : 'flexible';
        if (widget !== undefined && nextSize === size) return;
        if (widget !== undefined) api.remove(widget);
        onToken(''); size = nextSize; setMessage('Vui lòng hoàn tất xác minh bảo mật.');
        widget = api.render(container.current, {
        sitekey: siteKey, action, language: 'vi', theme: 'auto',
        size,
        'response-field': false,
        callback: (token: string) => { if (!disposed) { onToken(token); setMessage(''); setFailed(false); } },
        'expired-callback': () => { if (!disposed) { onToken(''); setMessage('Xác minh đã hết hạn. Vui lòng xác minh lại.'); } },
        'timeout-callback': () => fail('CSAT-TIMEOUT'),
        'error-callback': (code: unknown) => {
          // Cloudflare client codes have six digits. Reject arbitrary text from external scripts.
          fail(typeof code === 'string' && /^\d{6}$/.test(code) ? `CF-${code}` : 'CSAT-WIDGET');
          return true;
        },
        });
      };
      try { render(); } catch { fail('CSAT-RENDER'); return; }
      observer = new ResizeObserver(() => { try { render(); } catch { fail('CSAT-RENDER'); } });
      observer.observe(container.current);
    }).catch(() => fail('CSAT-LOAD'));
    return () => { disposed = true; observer?.disconnect(); if (widget !== undefined) api?.remove(widget); };
  }, [siteKey, action, onToken, retry]);

  return <div className="space-y-2" data-login-captcha>
    <div ref={container} className="min-h-16 w-full" aria-label="Xác minh bảo mật Cloudflare" />
    <p role="status" aria-live="polite" className="text-xs text-muted-foreground">{message}</p>
    {failed && siteKey && <button type="button" className="text-sm font-semibold text-primary underline underline-offset-4" onClick={() => setRetry(value => value + 1)}>Thử lại xác minh</button>}
    {failed && <SupportCopy key={supportCode} code={supportCode} stage="widget" />}
  </div>;
}

const storageKey = 'csat.login-verification.v1';
const verificationHeader = 'X-CSAT-Login-Verification';
type VerificationReply = { verified?: boolean; cookieReady?: boolean; proof?: string; error?: string; code?: string; stage?: string; requestId?: string };
async function verificationReply(response: Response): Promise<VerificationReply> {
  let body: unknown;
  try { body = await response.json(); } catch { throw new Error('CSAT-RESPONSE'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('CSAT-RESPONSE');
  const result = body as Record<string, unknown>;
  for (const key of ['proof', 'error', 'code', 'stage', 'requestId']) {
    if (key in result && typeof result[key] !== 'string') throw new Error('CSAT-RESPONSE');
  }
  return body as VerificationReply;
}
function initializationError(code: string) {
  if (code === 'CSAT-ORIGIN') return 'Vui lòng mở trang đăng nhập chính thức của CSAT.';
  if (code === 'CSAT-STORAGE') return 'Trình duyệt đang chặn bộ nhớ phiên. Vui lòng cho phép lưu dữ liệu của trang rồi thử lại.';
  if (code === 'CSAT-COOKIE') return 'Trình duyệt chưa giữ được cookie xác minh. Vui lòng cho phép cookie của trang rồi thử lại.';
  if (code === 'CSAT-CONFIG') return 'Chưa cấu hình được xác minh. Vui lòng liên hệ CSAT.';
  if (code === 'CSAT-SERVER') return 'Dịch vụ xác minh đang gián đoạn. Vui lòng thử lại hoặc gửi thông tin hỗ trợ cho CSAT.';
  if (code === 'CSAT-RESPONSE') return 'Phản hồi xác minh không hợp lệ. Vui lòng tải lại trang hoặc thử lại.';
  return 'Kết nối xác minh bị gián đoạn. Vui lòng kiểm tra mạng rồi thử lại.';
}
const VerificationContext = createContext({ ready: false, headers: {} as Record<string, string>, invalidate: () => {} });
export const useLoginVerification = () => useContext(VerificationContext);

function SupportCopy({ code, stage, requestId }: { code: string; stage: string; requestId?: string }) {
  const [copied, setCopied] = useState(false);
  const [info, setInfo] = useState('');
  async function copy() {
    const text = JSON.stringify({ code, stage, requestId, time: new Date().toISOString(), page: location.origin + location.pathname, version: 'login-verification-v2' }, null, 2);
    try { await navigator.clipboard.writeText(text); setCopied(true); }
    catch { setInfo(text); }
  }
  return <div><button type="button" className="text-sm underline underline-offset-4" onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép thông tin hỗ trợ'}</button>{info && <textarea readOnly aria-label="Thông tin hỗ trợ" className="w-full text-xs" value={info} onFocus={event => event.currentTarget.select()} />}</div>;
}

export function LoginVerificationGate({ config, children }: { config?: LoginCaptchaConfig; children: ReactNode }) {
  const enabled = !!config?.enabled;
  const [ready, setReady] = useState(!enabled);
  const [initialized, setInitialized] = useState(!enabled);
  const [proof, setProof] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string>();
  const [stage, setStage] = useState('bootstrap');
  const [retry, setRetry] = useState(0);
  const pending = useRef<{ captchaToken: string; requestId: string } | null>(null);
  const inFlight = useRef(false);
  const generation = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const invalidate = useCallback(() => {
    generation.current++;
    try { sessionStorage.removeItem(storageKey); } catch { /* Initialization explains unavailable storage. */ }
    pending.current = null; inFlight.current = false;
    setProof(''); setToken(''); setRequestId(undefined); setReady(false); setInitialized(false); setBusy(false); setRetry(value => value + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let disposed = false;
    async function initialize() {
      setError(''); setCode(''); setStage('storage-check');
      try {
        // Probe write access too; private/browser policy can allow reads but reject writes.
        const stored = sessionStorage.getItem(storageKey) || '';
        sessionStorage.setItem(storageKey, stored);
        setStage('bootstrap');
        const status = async () => {
          const response = await fetch('/api/auth/verification', { method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]), headers: { 'Content-Type': 'application/json', ...(stored ? { [verificationHeader]: stored } : {}) }, body: JSON.stringify({ action: 'status' }) });
          const result = await verificationReply(response);
          if (disposed) return result;
          if (typeof result.requestId === 'string' && /^[a-f0-9-]{36}$/.test(result.requestId)) setRequestId(result.requestId);
          if (typeof result.stage === 'string' && /^[a-z-]{1,40}$/.test(result.stage)) setStage(result.stage);
          if (!response.ok) throw new Error(typeof result.code === 'string' && /^CSAT-[A-Z]+$/.test(result.code) ? result.code : 'CSAT-SERVER');
          if (typeof result.verified !== 'boolean' || typeof result.cookieReady !== 'boolean') throw new Error('CSAT-RESPONSE');
          return result;
        };
        let result = await status();
        if (disposed) return;
        if (!result.cookieReady) { setStage('cookie-check'); result = await status(); }
        if (!result.cookieReady) { setStage('cookie-check'); throw new Error('CSAT-COOKIE'); }
        if (disposed) return;
        if (result.verified && stored) { setProof(stored); setReady(true); }
        else sessionStorage.removeItem(storageKey);
        setInitialized(true);
      } catch (error) {
        if (disposed) return;
        const reason = error instanceof DOMException && ['SecurityError', 'QuotaExceededError'].includes(error.name) ? 'CSAT-STORAGE' : error instanceof Error && /^CSAT-[A-Z]+$/.test(error.message) ? error.message : 'CSAT-CONNECTION';
        setCode(reason); setError(initializationError(reason));
      }
    }
    void initialize();
    return () => { disposed = true; controller.abort(); generation.current++; };
  }, [enabled, retry]);

  const confirm = useCallback(async () => {
    const attempt = pending.current;
    if (!attempt || inFlight.current) return;
    inFlight.current = true;
    const current = generation.current;
    setBusy(true); setError(''); setCode(''); setStage('server-verification');
    try {
      const response = await fetch('/api/auth/verification', { method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify', ...attempt }) });
      const result = await verificationReply(response);
      if (current !== generation.current) return;
      if (typeof result.requestId === 'string' && /^[a-f0-9-]{36}$/.test(result.requestId)) setRequestId(result.requestId);
      if (typeof result.stage === 'string' && /^[a-z-]{1,40}$/.test(result.stage)) setStage(result.stage);
      if (!response.ok || !result.proof) {
        setCode(result.code || 'CSAT-SERVER');
        if (response.status === 403) { pending.current = null; setToken(''); }
        throw new Error(result.error || 'Chưa xác nhận được. Vui lòng thử lại.');
      }
      // Confirm browser accepted the binding cookie before exposing the forms.
      const check = await fetch('/api/auth/verification', { method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/json', [verificationHeader]: result.proof }, body: JSON.stringify({ action: 'status' }) });
      const checked = await verificationReply(check);
      if (typeof checked.requestId === 'string' && /^[a-f0-9-]{36}$/.test(checked.requestId)) setRequestId(checked.requestId);
      if (typeof checked.stage === 'string' && /^[a-z-]{1,40}$/.test(checked.stage)) setStage(checked.stage);
      if (!check.ok) { setCode(checked.code || 'CSAT-SERVER'); throw new Error(initializationError(checked.code || 'CSAT-SERVER')); }
      if (!checked.verified || !checked.cookieReady) { setCode('CSAT-COOKIE'); throw new Error(initializationError('CSAT-COOKIE')); }
      if (current !== generation.current) return;
      setStage('proof-storage');
      sessionStorage.setItem(storageKey, result.proof);
      setProof(result.proof); setReady(true); pending.current = null;
    } catch (error) {
      if (current === generation.current) {
        if (error instanceof DOMException && ['SecurityError', 'QuotaExceededError'].includes(error.name)) { setCode('CSAT-STORAGE'); setError(initializationError('CSAT-STORAGE')); }
        else if (error instanceof Error && error.message === 'CSAT-RESPONSE') { setCode('CSAT-RESPONSE'); setError(initializationError('CSAT-RESPONSE')); }
        else setError(error instanceof Error && error.name !== 'TimeoutError' && !(error instanceof TypeError) ? error.message : initializationError('CSAT-CONNECTION'));
      }
    } finally {
      if (current === generation.current) { inFlight.current = false; setBusy(false); }
    }
  }, []);

  useEffect(() => {
    if (!token || ready) return;
    pending.current = { captchaToken: token, requestId: crypto.randomUUID() };
    setRequestId(pending.current.requestId);
    void confirm();
  }, [token, ready, confirm]);

  useEffect(() => {
    if (!ready || !enabled) return;
    host.current?.closest('section')?.querySelector('h2')?.focus();
    // Recheck on browser back/forward cache and after another tab logs out.
    const check = () => {
      if (document.visibilityState === 'hidden') return;
      const current = generation.current;
      void fetch('/api/auth/verification', { method: 'POST', cache: 'no-store', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', [verificationHeader]: proof }, body: JSON.stringify({ action: 'status' }), signal: AbortSignal.timeout(12000) }).then(async response => {
        if (response.ok && !(await response.json()).verified && current === generation.current) invalidate();
      }).catch(() => { /* Offline is not evidence that verification was revoked. Auth still checks it. */ });
    };
    window.addEventListener('pageshow', check); document.addEventListener('visibilitychange', check);
    return () => { window.removeEventListener('pageshow', check); document.removeEventListener('visibilitychange', check); };
  }, [ready, enabled, proof, invalidate]);

  return <VerificationContext.Provider value={{ ready, headers: proof ? { [verificationHeader]: proof } : {}, invalidate }}>
    <div ref={host}>
      <div hidden={!ready}>{children}</div>
      {!ready && <div className="space-y-4 py-6" data-login-verification aria-busy={busy}>
        <p className="font-semibold">XÁC MINH BẢO MẬT</p>
        <p className="text-sm text-muted-foreground">Vui lòng xác minh một lần để mở trang đăng nhập.</p>
        {!initialized && !error && <p role="status">Đang mở phiên xác minh…</p>}
        {initialized && !token && code !== 'CSAT-ORIGIN' && <LoginCaptcha siteKey={config?.siteKey || ''} action="login_page" onToken={setToken} />}
        {busy && <p role="status">Đang xác nhận…</p>}
        {error && <div role="alert" className="space-y-3 text-sm"><p>{error}</p><p>Mã hỗ trợ: {code || 'CSAT-CONNECTION'}</p><SupportCopy key={`${code}:${stage}:${requestId}`} code={code || 'CSAT-CONNECTION'} stage={stage} requestId={requestId} />
          {code === 'CSAT-ORIGIN'
            ? <a className="text-primary font-semibold underline" href={officialLoginUrl(new URLSearchParams(window.location.search)).href}>Mở trang đăng nhập chính thức</a>
            : <button type="button" disabled={busy} className="text-primary font-semibold underline" onClick={() => pending.current ? void confirm() : invalidate()}>Thử lại xác nhận</button>}
        </div>}
      </div>}
    </div>
  </VerificationContext.Provider>;
}
