'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ojContests, parseOJContestReferences, resolveOJOrganizationReference } from '@/lib/oj-grants';
import { ParentOJPanel } from './ParentOJPanel';

type Workspace = { connection_ready?: boolean; classes: { class_id: string; name: string; organization_id: number | null; revision: number }[]; students: { student_id: string; name: string; username: string | null; state: string | null; revision: number; pending_request: string | null }[]; sessions: { session_id: string; date: string; start_time: string; contest_ids: number[]; revision: number }[] };
type Area = 'account' | 'session' | 'organization';
const field = 'mt-2 block min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60';
const button = 'inline-flex min-h-12 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none';
const panel = 'min-w-0 space-y-4 rounded-xl border border-border bg-card p-5 text-card-foreground';

export function OJWorkspace({ admin }: { admin: boolean }) {
  const [workspace, setWorkspace] = useState<Workspace>({ classes: [], students: [], sessions: [] });
  const [classId, setClassId] = useState(''), [studentId, setStudentId] = useState(''), [sessionId, setSessionId] = useState(''), [search, setSearch] = useState('');
  const [code, setCode] = useState(''), [reason, setReason] = useState(''), [organization, setOrganization] = useState(''), [contests, setContests] = useState('');
  const [busy, setBusy] = useState<Area | null>(null), [error, setError] = useState<Partial<Record<Area, string>>>({}), [notice, setNotice] = useState<Partial<Record<Area, string>>>({});
  const [loading, setLoading] = useState(true), [loadError, setLoadError] = useState(''), [loadedScope, setLoadedScope] = useState<string | null>(null);
  const request = useRef<{ id: string; student: string; revision: number } | null>(null);
  const writing = useRef(false), generation = useRef(0), mounted = useRef(true);
  const focusReturn = useRef<HTMLElement | null>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; generation.current++; }; }, []);
  useEffect(() => {
    if (busy) return;
    const target = focusReturn.current; focusReturn.current = null;
    if (target?.isConnected && document.activeElement === document.body) target.focus();
  }, [busy]);
  const scope = classId + ':' + search;
  const load = useCallback(async (signal?: AbortSignal) => {
    const version = ++generation.current;
    setLoading(true);
    try {
      const timeout = AbortSignal.timeout(15000);
      const res = await fetch('/api/oj/links?' + new URLSearchParams({ ...(classId ? { class: classId } : {}), q: search }), { cache: 'no-store', signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chưa tải được danh sách kết nối.');
      if (version !== generation.current || signal?.aborted) return;
      setWorkspace(data); setLoadedScope(scope); setLoadError('');
    } catch (e) {
      if (version === generation.current && !signal?.aborted) setLoadError(e instanceof Error && e.name !== 'TimeoutError' ? e.message : 'Chưa tải được danh sách kết nối. Vui lòng thử lại.');
    } finally { if (version === generation.current && !signal?.aborted) setLoading(false); }
  }, [classId, search, scope]);
  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(() => { void load(abort.signal); }, 250);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [load]);
  const current = loadedScope === scope && !loadError;
  const student = current ? workspace.students.find(s => s.student_id === studentId) : undefined;
  const selectedClass = current ? workspace.classes.find(c => c.class_id === classId) : undefined;
  const session = current ? workspace.sessions.find(s => s.session_id === sessionId) : undefined;
  async function send(area: Area, prepare: () => object | Promise<object>, success = 'Đã lưu kết nối.') {
    if (writing.current || !current || loading) return;
    focusReturn.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    writing.current = true; setBusy(area); setError(e => ({ ...e, [area]: '' })); setNotice(n => ({ ...n, [area]: '' }));
    let attempted = false;
    try {
      const body = await prepare();
      if (!mounted.current) return;
      attempted = true;
      const res = await fetch('/api/oj/links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Chưa lưu được liên kết.');
      setNotice(n => ({ ...n, [area]: success }));
      if (area === 'account') { setCode(''); request.current = null; }
      if (area === 'session' && 'values' in body && Array.isArray(body.values)) setContests(body.values.join(', '));
    } catch (e) { setError(errors => ({ ...errors, [area]: e instanceof Error && !(e instanceof TypeError) && e.name !== 'TimeoutError' ? e.message : 'Chưa xác nhận kết quả. Tải lại trạng thái hoặc đối soát thao tác đang chờ trước khi thử lại.' })); }
    finally { if (mounted.current) { if (attempted) await load(); setBusy(null); } writing.current = false; }
  }
  function exchange() {
    if (!student) return;
    if (!request.current || request.current.student !== studentId) request.current = { id: student.pending_request || crypto.randomUUID(), student: studentId, revision: student.revision };
    void send('account', () => ({ action: 'exchange', studentId, code, reason, requestId: request.current!.id, revision: request.current!.revision }));
  }
  function saveContests() {
    if (!session) return;
    void send('session', async () => {
      const references = parseOJContestReferences(contests);
      if (references.some(ref => typeof ref === 'string') && (!student || student.state !== 'active')) throw new Error('Chọn học sinh đã liên kết OJ để tra mã contest. Hoặc nhập ID dạng số từ trang quản trị OJ.');
      const values: number[] = [];
      for (const ref of references) {
        if (typeof ref === 'number') { values.push(ref); continue; }
        const res = await fetch('/api/oj/accounts?' + new URLSearchParams({ student: studentId, kind: 'contests', contest: ref }), { cache: 'no-store', signal: AbortSignal.timeout(15000) });
        const data = await res.json();
        if (res.status === 404) throw new Error(`Không tìm thấy mã “${ref}” trong phạm vi tài khoản học sinh này. Kiểm tra học sinh đã đăng ký/tham gia contest, hoặc dùng ID dạng số từ quản trị OJ.`);
        if (!res.ok) throw new Error(data.error || 'Chưa tra được contest. Thử lại sau.');
        const parsed = ojContests.safeParse(data.data);
        const match = data.connected && parsed.success ? parsed.data.items.find(item => item.contest.key === ref) : undefined;
        if (!match || !Number.isSafeInteger(match.contest.contest_id) || match.contest.contest_id <= 0) throw new Error(`Chưa tra được mã “${ref}” từ tài khoản học sinh này. Kiểm tra học sinh đã đăng ký/tham gia contest, hoặc dùng ID dạng số từ quản trị OJ.`);
        values.push(match.contest.contest_id);
      }
      if (new Set(values).size !== values.length) throw new Error('Hai mục cùng trỏ tới một contest. Chỉ giữ một mã hoặc ID cho contest đó.');
      return { action: 'mapping', kind: 'session', id: session.session_id, values, revision: session.revision };
    }, 'Đã lưu contest của buổi.');
  }
  function saveOrganization() {
    if (!selectedClass) return;
    void send('organization', async () => {
      const signal = AbortSignal.timeout(20000);
      const match = await resolveOJOrganizationReference(organization, async cursor => {
        if (!student || student.state !== 'active') throw new Error('Chọn học sinh đã liên kết OJ và là thành viên tổ chức để tra tên hoặc slug.');
        if (!mounted.current) throw new Error('Đã rời trang kết nối.');
        const res = await fetch('/api/oj/accounts?' + new URLSearchParams({ student: studentId, kind: 'organizations', ...(cursor ? { cursor } : {}) }), { cache: 'no-store', signal });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Chưa tải được tổ chức OJ. Vui lòng thử lại.');
        if (!data.connected) throw new Error('Liên kết OJ không còn hoạt động. Tải lại danh sách và kiểm tra tài khoản học sinh.');
        return data.data;
      });
      return { action: 'mapping', kind: 'class', id: classId, values: [match.organization_id], revision: selectedClass.revision };
    }, 'Đã lưu tổ chức của lớp.');
  }
  function feedback(area: Area) {
    return <>{error[area] && <p id={'oj-' + area + '-error'} role="alert" className="break-words text-sm text-destructive">{error[area]}</p>}{notice[area] && <p role="status" className="text-sm">{notice[area]}</p>}</>;
  }
  function edit(area: Area) { setError(e => ({ ...e, [area]: '' })); setNotice(n => ({ ...n, [area]: '' })); }
  function changeScope() { generation.current++; setError({}); setNotice({}); }
  return <div className="mx-auto max-w-6xl space-y-6 rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6">
    <header className="space-y-2"><h1 className="text-2xl font-bold normal-case">Kết nối CSATOJ</h1><p className="text-sm">Gắn contest vào buổi học để phụ huynh xem kết quả và xếp hạng của con.</p></header>
    {admin && workspace.connection_ready === false && <section aria-labelledby="oj-config-title" className={panel}><h2 id="oj-config-title" className="font-bold">Chưa bật kết nối CSATOJ</h2><p className="text-sm">Cần cập nhật cấu hình OJ trên máy chủ và triển khai lại trước khi liên kết tài khoản học sinh. Đăng nhập Google và hồ sơ lớp vẫn hoạt động độc lập.</p></section>}
    <section aria-label="Chọn lớp và học sinh" className="grid gap-4 md:grid-cols-2">
      <label className="block text-sm font-medium">Lớp<select aria-label="Lớp" className={field} disabled={!!busy} value={classId} onChange={e => { changeScope(); setClassId(e.target.value); setStudentId(''); setSessionId(''); setOrganization(''); setContests(''); setCode(''); setReason(''); request.current = null; }}><option value="">{admin ? 'Tất cả học sinh' : 'Chọn lớp đang phụ trách'}</option>{workspace.classes.map(c => <option key={c.class_id} value={c.class_id}>{c.name}</option>)}</select></label>
      {admin && <label className="block text-sm font-medium">Tìm học sinh<input type="search" className={field} disabled={!!busy} placeholder="Nhập tên học sinh" value={search} onChange={e => { changeScope(); setSearch(e.target.value); }}/></label>}
      <label className="block text-sm font-medium md:col-span-2">Học sinh<select aria-label="Học sinh" aria-describedby="oj-student-help" className={field} disabled={!!busy || !current} value={studentId} onChange={e => { setStudentId(e.target.value); setCode(''); setReason(''); setError({}); setNotice({}); request.current = null; }}><option value="">Chọn học sinh (tùy chọn khi nhập ID số)</option>{current && workspace.students.map(s => <option key={s.student_id} value={s.student_id}>{s.name} · {s.username || 'Chưa liên kết'}</option>)}</select><span id="oj-student-help" className="mt-2 block text-sm font-normal text-card-foreground/75">Tra mã contest cần tài khoản OJ đã liên kết.</span></label>
    </section>
    {loadError ? <div role="alert" className="space-y-2 text-sm"><p>{loadError} Chưa thể lưu khi trạng thái chưa được cập nhật.</p><button className={button} disabled={!!busy || loading} onClick={() => void load()}>Tải lại danh sách</button></div> : loading || loadedScope !== scope ? <p role="status" className="text-sm">Đang tải danh sách kết nối…</p> : null}
    {!classId && current && <p className="rounded-md bg-muted p-4 text-sm">Chọn lớp để gắn contest cho buổi học. Liên kết tài khoản học sinh ở phần bên dưới.</p>}
    {selectedClass && <section aria-labelledby="oj-session-title" className={panel}>
      <div className="space-y-1"><h2 id="oj-session-title" className="text-lg font-semibold">Contest của buổi học</h2><p className="text-sm text-card-foreground/75">Hiển thị trong Kết quả CSATOJ của phụ huynh, khi OJ cho phép công bố.</p></div>
      <label className="block text-sm font-medium">Buổi học<select aria-label="Buổi học" className={field} disabled={!!busy} value={sessionId} onChange={e => { setSessionId(e.target.value); setContests(workspace.sessions.find(s => s.session_id === e.target.value)?.contest_ids.join(', ') || ''); setError(errors => ({ ...errors, session: '' })); setNotice(n => ({ ...n, session: '' })); }}><option value="">{workspace.sessions.length ? 'Chọn buổi học' : 'Lớp chưa có buổi học'}</option>{workspace.sessions.map(s => <option key={s.session_id} value={s.session_id}>{s.date.split('-').reverse().join('/')} · {s.start_time.slice(0, 5)}</option>)}</select></label>
      {session && <form className="space-y-4" onSubmit={e => { e.preventDefault(); saveContests(); }}>
        <label className="block text-sm font-medium">ID hoặc mã contest<input aria-describedby={'oj-contests-help' + (error.session ? ' oj-session-error' : '')} aria-invalid={!!error.session} className={field} maxLength={2600} disabled={!!busy} placeholder="Ví dụ: ma_contest, 123" value={contests} onChange={e => { setContests(e.target.value); edit('session'); }}/></label>
        <p id="oj-contests-help" className="text-sm text-card-foreground/75">Tối đa 20 mục, cách nhau bằng dấu phẩy. Mã lấy sau /contest/ trong đường dẫn OJ; cần học sinh đã đăng ký/tham gia. Để trống và lưu để gỡ tất cả.</p>
        <p className="text-sm text-card-foreground/75">ID số lấy từ quản trị OJ và lưu trực tiếp. Chỉ lưu liên kết, không tạo contest hay đăng ký thi.</p>
        {feedback('session')}<button className={button + ' bg-foreground! text-background! hover:opacity-90'} disabled={!!busy || loading} type="submit">{busy === 'session' ? 'Đang đối chiếu và lưu…' : 'Lưu contest của buổi'}</button>
      </form>}
    </section>}
    {selectedClass && admin && <section aria-labelledby="oj-organization-title" className={panel}>
      <div className="space-y-1"><h2 id="oj-organization-title" className="text-lg font-semibold">Tổ chức của lớp</h2><p className="text-sm text-card-foreground/75">Ghi nhận tổ chức OJ tương ứng với lớp; không dùng để tính hạng và không hiện ở phụ huynh.</p></div>
      <p className="text-sm">Trạng thái: <strong>{selectedClass.organization_id ? 'Đã liên kết tổ chức OJ' : 'Chưa liên kết'}</strong></p>
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); saveOrganization(); }}>
        <label className="block text-sm font-medium">Tên hoặc slug tổ chức<input aria-describedby={'oj-organization-help' + (error.organization ? ' oj-organization-error' : '')} aria-invalid={!!error.organization} className={field} disabled={!!busy} maxLength={200} value={organization} placeholder="Tên đầy đủ hoặc slug trên OJ" onChange={e => { setOrganization(e.target.value); edit('organization'); }}/></label>
        <p id="oj-organization-help" className="text-sm text-card-foreground/75">Chọn học sinh đã liên kết OJ và thuộc tổ chức. Nhập tên đầy đủ hoặc slug sau /organization/; không nhập ID số. Nếu trùng tên, dùng slug.</p>
        <p className="text-sm text-card-foreground/75">Chỉ lưu liên kết, không tạo tổ chức hay thêm thành viên trên OJ.</p>
        {feedback('organization')}<button className={button} disabled={!!busy || loading || !organization.trim()} type="submit">{busy === 'organization' ? 'Đang đối chiếu và lưu…' : 'Lưu tổ chức'}</button>
      </form>
    </section>}
    {admin && student && <section aria-labelledby="oj-account-title" className={panel}><h2 id="oj-account-title" className="text-lg font-semibold">Tài khoản học sinh OJ</h2><p className="text-sm">{student.name} · <strong>{student.username || 'Chưa liên kết'}</strong> · {student.state === 'active' ? 'Đang hoạt động' : student.pending_request ? 'Đang chờ đối soát' : 'Chưa hoạt động'}</p>
      <p id="oj-code-help" className="text-sm text-card-foreground/75">Xin mã 43 ký tự từ admin CSATOJ. Mã dùng một lần, có hiệu lực 10 phút. Đây là mã liên kết tài khoản học sinh, khác với mã contest.</p>
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); exchange(); }}>
        <label className="block text-sm font-medium">Mã kết nối từ admin OJ<input type="password" autoComplete="off" aria-describedby="oj-code-help" maxLength={43} disabled={!!busy} className={field} value={code} onChange={e => { setCode(e.target.value); edit('account'); }}/></label>
        <label className="block text-sm font-medium">Lý do liên kết<input maxLength={500} disabled={!!busy} className={field} value={reason} onChange={e => { setReason(e.target.value); edit('account'); }}/></label>
        {feedback('account')}<button className={button} type="submit" disabled={!!busy || loading || workspace.connection_ready !== true || !/^[A-Za-z0-9_-]{43}$/.test(code) || !reason.trim()}>{busy === 'account' ? 'Đang xử lý…' : student.pending_request ? 'Thử lại kết nối' : 'Lưu kết nối'}</button>
      </form>
      {student.pending_request && <div className="space-y-3"><p className="text-sm">Chưa xác nhận xong. Kiểm tra kết quả để đối soát mà không cần nhập lại mã. Nếu thử lại kết nối, giữ nguyên mã cũ.</p><div className="flex flex-wrap gap-3"><button className={button} disabled={!!busy || loading || workspace.connection_ready !== true} onClick={() => send('account', () => ({ action: 'recover', requestId: student.pending_request }))}>Kiểm tra kết quả</button><button className={button} disabled={!!busy || loading || workspace.connection_ready !== true} onClick={() => send('account', () => ({ action: 'abandon', requestId: student.pending_request }), 'Đã dừng thao tác. Có thể nhập mã mới.')}>Dừng thao tác để nhập mã mới</button></div></div>}
    </section>}
    {student && <ParentOJPanel key={student.student_id + ':' + student.revision + ':' + workspace.sessions.map(s => s.session_id + ':' + s.revision).join('|')} studentId={student.student_id} sessions={workspace.sessions} staff/>}
  </div>;
}
