'use client';
import { changeTutorSessions } from '@/features/classes/client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { createClient } from '@/lib/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, ArrowLeft, Calendar as CalendarIcon, User as UserIcon, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { formatNumber } from '@/lib/format';
import { Combobox } from '@/components/ui/combobox';
import { useAlert, useConfirm } from '@/components/ui/use-dialog';

// L1 FIX: Tránh lỗi timezone khi parse chuỗi 'YYYY-MM-DD'
// new Date('2026-06-17') trả về UTC midnight → bị lệch múi giờ → sai thứ trong tuần
// parseLocalDate tạo Date theo giờ địa phương, không bị ảnh hưởng bởi GMT offset
const parseLocalDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const formatLocalDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function TutorClassDetailPage() {
  const params = useParams();
  const classId = params.class_id as string;
  const router = useRouter();
  const supabase = createClient();
  
  const [classData, setClassData] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tutorId, setTutorId] = useState<string>('');
  const { alert: showAlert, AlertDialog } = useAlert();
  const { confirm, ConfirmDialog } = useConfirm();

  const [isAddSessionModalOpen, setIsAddSessionModalOpen] = useState(false);
  const [newSessionDate, setNewSessionDate] = useState('');
  const [newSessionStart, setNewSessionStart] = useState('18:00');
  const [newSessionEnd, setNewSessionEnd] = useState('19:30');

  // bulk delete state
  const [bulkDeleteSession, setBulkDeleteSession] = useState<any>(null);
  const [bulkDelStart, setBulkDelStart] = useState('');
  const [bulkDelEnd, setBulkDelEnd] = useState('');

  // bulk add state
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [bulkAddStart, setBulkAddStart] = useState('');
  const [bulkAddEnd, setBulkAddEnd] = useState('');
  const [bulkAddDay, setBulkAddDay] = useState('1'); 
  const [bulkAddStartTime, setBulkAddStartTime] = useState('18:00');
  const [bulkAddEndTime, setBulkAddEndTime] = useState('20:00');

  async function fetchClassDetails() {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return;

    // Verify ownership
    const { data: tutorData } = await supabase
      .from('tutors')
      .select('tutor_id')
      .eq('auth_uid', userData.user.id)
      .single();

    if (!tutorData) {
        setLoading(false);
        return;
    }
    setTutorId(tutorData.tutor_id);

    const { data: cData } = await supabase
      .from('class_current_state')
      .select('*')
      .eq('class_id', classId)
      .eq('tutor_id', tutorData.tutor_id)
      .single();
    
    if (!cData) {
        await showAlert({ title: 'Lỗi', description: 'Không tìm thấy lớp học hoặc không có quyền truy cập.', variant: 'error' });
        router.push('/tutor/classes');
        return;
    }
    setClassData(cData);

    const [{ data: sData }, { data: sessData }] = await Promise.all([
       supabase
         .from('class_students_current')
         .select('tuition_fee_per_session, students(student_id, name, parent_number, parent_link, student_contact)')
         .eq('class_id', classId)
         .eq('status', 'active'), // Lỗi A FIX: Chỉ hiển thị học sinh đang học, ẩn học sinh đã nghỉ (dropped)
       supabase
         .from('sessions')
         .select('*')
         .eq('class_id', classId)
         .order('date', { ascending: false })
    ]);

    if (sData) setStudents(sData);
    if (sessData) setSessions(sessData);

    setLoading(false);
  }

  useEffect(() => {
    fetchClassDetails();
  }, [classId]);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionDate || !newSessionStart || !newSessionEnd) return;
    
    try {
      await changeTutorSessions(classId,{action:'add_sessions',sessions:[{date:newSessionDate,start_time:newSessionStart,end_time:newSessionEnd}]});
      setIsAddSessionModalOpen(false);
      fetchClassDetails();
    } catch (error: any) {
      await showAlert({ title: 'Lỗi', description: "Lỗi tạo buổi học: " + error.message, variant: 'error' });
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    const sessionToDel = sessions.find(s => s.session_id === sessionId);
    if (sessionToDel?.billing_period) {
      await showAlert({ title: 'Không thể xóa', description: 'Buổi học này đã được chốt lương/thu học phí (đã nằm trong kỳ thanh toán).', variant: 'error' });
      return;
    }


    const ok = await confirm({
      title: 'Hủy buổi học này?',
      description: 'Hành động này sẽ HỦY buổi học này. Bạn có chắc chắn không?',
      confirmText: 'Xóa',
      variant: 'destructive',
    });
    if (!ok) return;
    try {
      await changeTutorSessions(classId,{action:'cancel_sessions',session_ids:[sessionId]});
      fetchClassDetails();
    } catch (error: any) {
      await showAlert({ title: 'Lỗi', description: "Lỗi xóa buổi học: " + error.message, variant: 'error' });
    }
  };

  const openBulkDelete = (s: any) => {
    setBulkDeleteSession(s);
    setBulkDelStart(s.date);
    setBulkDelEnd(s.date);
  };

  const handleBulkDelete = async () => {
    if(!bulkDelStart || !bulkDelEnd || !bulkDeleteSession) return;
    
    const dDate = parseLocalDate(bulkDeleteSession.date);
    const dayOfWeek = dDate.getDay();

    const { data: toDelete } = await supabase.from('sessions')
      .select('session_id, date, billing_period')
      .eq('class_id', classId)
      .eq('start_time', bulkDeleteSession.start_time)
      .eq('end_time', bulkDeleteSession.end_time)
      .gte('date', bulkDelStart)
      .lte('date', bulkDelEnd)
      .eq('status', 'scheduled');

    if(!toDelete || toDelete.length === 0) {
      await showAlert({ title: 'Lỗi', description: 'Không tìm thấy buổi học nào phù hợp để xóa.', variant: 'warning' });
      return;
    }
    
    const hasBilledSession = toDelete.some(s => s.billing_period != null);
    if (hasBilledSession) {
      await showAlert({ title: 'Không thể xóa', description: 'Trong loạt buổi học này có buổi đã được chốt lương/thu học phí. Không thể xóa.', variant: 'error' });
      return;
    }

    const filteredToDelete = toDelete.filter(s => parseLocalDate(s.date).getDay() === dayOfWeek);

    if(filteredToDelete.length === 0) {
       await showAlert({ title: 'Lỗi', description: 'Không tìm thấy buổi học nào phù hợp để xóa.', variant: 'warning' });
       return;
    }

    const ok = await confirm({
      title: `Xóa ${filteredToDelete.length} buổi học?`,
      description: `Tìm thấy ${filteredToDelete.length} buổi học. Bạn có chắc muốn xóa tất cả?`,
      confirmText: 'Xóa',
      variant: 'destructive',
    });
    if (!ok) return;

    const sessionIds = filteredToDelete.map(s => s.session_id);
    try {await changeTutorSessions(classId,{action:'cancel_sessions',session_ids:sessionIds});}
    catch(error){await showAlert({title:'Lỗi',description:(error as Error).message,variant:'error'});return;}
    await showAlert({ title: 'Thành công', description: 'Đã hủy loạt buổi học.', variant: 'success' });
    
    setBulkDeleteSession(null);
    fetchClassDetails();
  };

  const handleBulkAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!bulkAddStart || !bulkAddEnd || !bulkAddStartTime || !bulkAddEndTime) return;
    
    const dStart = parseLocalDate(bulkAddStart);
    const dEnd = parseLocalDate(bulkAddEnd);
    const targetDay = parseInt(bulkAddDay);
    
    const generatedSessions = [];
    let currentDate = dStart;

    while (currentDate <= dEnd) {
      if (currentDate.getDay() === targetDay) {
        generatedSessions.push({
          class_id: classId,
          date: formatLocalDate(currentDate),
          start_time: bulkAddStartTime,
          end_time: bulkAddEndTime,
          csat_fee_snapshot: classData?.csat_fee_per_session || 0,
          tutor_id_snapshot: classData?.tutor_id || tutorId,
          status: 'scheduled'
        });
      }
      currentDate = new Date(currentDate.getTime() + 24*60*60*1000);
    }
    
    if(generatedSessions.length === 0) {
       await showAlert({ title: 'Lỗi', description: 'Không có buổi học nào được tạo trong khoảng thời gian này.', variant: 'warning' });
       return;
    }

    try {
      await changeTutorSessions(classId,{action:'add_sessions',sessions:generatedSessions.map(s=>({date:s.date,start_time:s.start_time,end_time:s.end_time}))});
      await showAlert({ title: 'Thành công', description: `Đã tạo thành công ${generatedSessions.length} buổi học.`, variant: 'success' });
      setIsBulkAddOpen(false);
      fetchClassDetails();
    } catch (err: any) {
      await showAlert({ title: 'Lỗi', description: "Lỗi: " + err.message, variant: 'error' });
    }
  };

  if (loading) return <div className="p-8">Đang tải dữ liệu...</div>;

  const isEndingOrEnded = classData && new Date(classData.end_date) <= new Date();

  return (
    <div className="space-y-6">
      <AlertDialog />
      <ConfirmDialog />
      {isEndingOrEnded && (
        <div className="bg-amber-100 border border-amber-400 text-amber-700 px-4 py-3 rounded-lg flex flex-col sm:flex-row justify-between items-center shadow-sm">
           <div>
             <strong className="font-bold">Nhắc nhở: </strong>
             <span className="block sm:inline"> Lớp học này đã kết thúc thời gian dự kiến <strong>({format(new Date(classData.end_date), 'dd/MM/yyyy')})</strong>. Bạn có muốn gia hạn thêm?</span>
             <br/>
             <span className="text-sm opacity-80 mt-1 block">Liên hệ admin để cập nhật thời hạn lớp và xếp lịch mới.</span>
           </div>
           <Button variant="outline" className="mt-3 sm:mt-0 border-amber-500 text-amber-700 bg-card hover:bg-amber-50 shrink-0" onClick={() => setIsBulkAddOpen(true)}>Bổ sung lịch trong thời hạn lớp</Button>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push('/tutor/classes')}><ArrowLeft className="h-4 w-4" /></Button>
          <div>
             <h2 className="text-2xl font-bold tracking-tight text-foreground">{classData?.name}</h2>
             <p className="text-emerald-700 font-medium text-sm mt-1">🛡️ Định mức Battle Pass CSAT: {formatNumber(classData?.csat_fee_per_session || 0)} VND/Buổi</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3"><Button onClick={() => router.push('/tutor/classes/'+classId+'/learning')}>Lộ trình & nội dung buổi</Button><Button variant="outline" onClick={() => router.push('/tutor/reviews')}>Nhận xét tháng</Button></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {/* Thông tin học viên */}
         <Card>
           <CardHeader>
             <CardTitle className="flex items-center gap-2"><UserIcon className="w-5 h-5 text-indigo-500"/>Danh Sách Học Sinh</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="space-y-4">
                {students.map((assoc, idx) => {
                    const st = assoc.students;
                    return (
                        <div key={st.student_id} className="flex justify-between items-center p-3 border rounded-lg bg-secondary/50">
                            <div>
                                <p className="font-semibold">{st.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Liên lạc: {st.student_contact || st.parent_number || st.parent_link || '---'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-emerald-600">Học phí: {formatNumber(assoc.tuition_fee_per_session)}đ/b</p>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="mt-2 text-primary border-indigo-200 hover:bg-indigo-50"
                                  onClick={() => router.push(`/tutor/classes/${classId}/students/${st.student_id}/review`)}
                                >
                                  <MessageSquare className="w-3 h-3 mr-1" /> Nhận xét
                                </Button>
                            </div>
                        </div>
                    )
                })}
                {students.length === 0 && <p className="text-muted-foreground text-sm">Chưa có học sinh nào.</p>}
             </div>
           </CardContent>
         </Card>

         {/* Thông tin buổi học */}
         <Card>
           <CardHeader className="flex flex-row items-center justify-between pb-2">
             <CardTitle className="flex items-center gap-2"><CalendarIcon className="w-5 h-5 text-indigo-500"/>Lịch Dạy & Buổi Học</CardTitle>
             <div className="flex gap-2">
               <Button size="sm" onClick={() => setIsAddSessionModalOpen(true)}><Plus className="w-4 h-4 mr-1"/> Buổi lẻ</Button>
               <Button size="sm" variant="outline" className="border-indigo-200 text-primary" onClick={() => setIsBulkAddOpen(true)}><CalendarIcon className="w-4 h-4 mr-1" /> Thêm loạt</Button>
             </div>
           </CardHeader>
           <CardContent>
               <div className="h-[400px] overflow-y-auto pr-2 space-y-3">
                   {sessions.map((sess) => (
                       <div key={sess.session_id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg gap-2">
                           <div>
                               <p className="font-semibold text-foreground">{format(new Date(sess.date), 'dd/MM/yyyy')} <span className="text-xs font-normal text-muted-foreground">(Thứ {new Date(sess.date).getDay() === 0 ? 'CN' : new Date(sess.date).getDay() + 1})</span></p>
                               <p className="text-sm text-muted-foreground">{sess.start_time.substring(0,5)} - {sess.end_time.substring(0,5)}</p>
                           </div>
                           <div className="flex flex-wrap items-center gap-2">
                               <span className={`px-2 py-0.5 text-xs font-semibold rounded-sm ${sess.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                   {sess.status === 'completed' ? 'Đã dạy' : 'Chưa dạy'}
                               </span>
                               {sess.status === 'scheduled' && (
                                   <>
                                      <Button variant="outline" size="sm" className="h-8" onClick={() => openBulkDelete(sess)}>Xóa định kỳ</Button>
                                      <Button variant="destructive" size="sm" className="h-8 w-8 p-0" title="Hủy 1 buổi" onClick={() => handleDeleteSession(sess.session_id)}>
                                          <Trash2 className="w-4 h-4" />
                                      </Button>
                                   </>
                               )}
                           </div>
                       </div>
                   ))}
                   {sessions.length === 0 && <p className="text-muted-foreground text-sm mt-4">Chưa có lịch dạy nào.</p>}
               </div>
           </CardContent>
         </Card>
      </div>

       <Dialog open={isAddSessionModalOpen} onOpenChange={setIsAddSessionModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm Buổi Học (Tăng cường / Bù / Tự tạo)</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSession} className="space-y-4 py-4">
            {/* B5: Cảnh báo xung đột lịch */}
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
              ⚠️ Lưu ý: Hãy kiểm tra không trùng lịch với các lớp khác bạn đang dạy.
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Ngày dạy <span className="text-destructive">*</span></label>
              <Input type="date" value={newSessionDate} onChange={(e) => setNewSessionDate(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Từ giờ <span className="text-destructive">*</span></label>
                  <Input type="time" value={newSessionStart} onChange={(e) => setNewSessionStart(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Đến giờ <span className="text-destructive">*</span></label>
                  <Input type="time" value={newSessionEnd} onChange={(e) => setNewSessionEnd(e.target.value)} required />
                </div>
            </div>
            <DialogFooter className="pt-4">
               <Button type="button" variant="outline" onClick={() => setIsAddSessionModalOpen(false)}>Hủy</Button>
               <Button type="submit">Lưu buổi học</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Modal */}
      <Dialog open={!!bulkDeleteSession} onOpenChange={(open) => !open && setBulkDeleteSession(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa Loạt Buổi Học Định Kỳ</DialogTitle>
            <DialogDescription>
              Xóa tất cả các buổi học <strong>{bulkDeleteSession?.start_time.substring(0,5)} - {bulkDeleteSession?.end_time.substring(0,5)}</strong> cùng <strong>Thứ {bulkDeleteSession && new Date(parseInt(bulkDeleteSession.date.split('-')[0]), parseInt(bulkDeleteSession.date.split('-')[1]) - 1, parseInt(bulkDeleteSession.date.split('-')[2])).getDay() === 0 ? 'Chủ Nhật' : bulkDeleteSession && (new Date(parseInt(bulkDeleteSession.date.split('-')[0]), parseInt(bulkDeleteSession.date.split('-')[1]) - 1, parseInt(bulkDeleteSession.date.split('-')[2])).getDay() + 1)}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 mt-2">
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="text-sm font-medium">Bắt đầu từ ngày</label>
                 <Input type="date" value={bulkDelStart} onChange={(e) => setBulkDelStart(e.target.value)} />
               </div>
               <div>
                 <label className="text-sm font-medium">Đến ngày</label>
                 <Input type="date" value={bulkDelEnd} onChange={(e) => setBulkDelEnd(e.target.value)} />
               </div>
             </div>
          </div>
          <DialogFooter>
             <Button variant="outline" onClick={() => setBulkDeleteSession(null)}>Hủy</Button>
             <Button variant="destructive" onClick={handleBulkDelete}>Xóa {bulkDeleteSession && new Date(parseInt(bulkDeleteSession.date.split('-')[0]), parseInt(bulkDeleteSession.date.split('-')[1]) - 1, parseInt(bulkDeleteSession.date.split('-')[2])).getDay() === 0 ? 'Chủ Nhật' : bulkDeleteSession && ('Thứ ' + (new Date(parseInt(bulkDeleteSession.date.split('-')[0]), parseInt(bulkDeleteSession.date.split('-')[1]) - 1, parseInt(bulkDeleteSession.date.split('-')[2])).getDay() + 1))} định kỳ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Bulk Add Modal */}
      <Dialog open={isBulkAddOpen} onOpenChange={setIsBulkAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm Loạt Buổi Học Định Kỳ</DialogTitle>
            <DialogDescription>
              Tạo hàng loạt buổi học theo lịch cố định hàng tuần.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBulkAdd} className="space-y-4 py-4">
            {/* B5: Cảnh báo xung đột lịch */}
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
              ⚠️ Lưu ý: Hãy kiểm tra không trùng lịch với các lớp khác bạn đang dạy trong khoảng thời gian này.
            </div>
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="text-sm font-medium">Từ ngày (Bắt đầu)</label>
                 <Input type="date" value={bulkAddStart} onChange={(e) => setBulkAddStart(e.target.value)} required />
               </div>
               <div>
                 <label className="text-sm font-medium">Đến ngày (Kết thúc)</label>
                 <Input type="date" value={bulkAddEnd} onChange={(e) => setBulkAddEnd(e.target.value)} required />
               </div>
             </div>
             
             <div>
               <label className="text-sm font-medium">Ngày Trong Tuần</label>
               <Combobox
                 options={[
                   { value: '1', label: 'Thứ Hai' },
                   { value: '2', label: 'Thứ Ba' },
                   { value: '3', label: 'Thứ Tư' },
                   { value: '4', label: 'Thứ Năm' },
                   { value: '5', label: 'Thứ Sáu' },
                   { value: '6', label: 'Thứ Bảy' },
                   { value: '0', label: 'Chủ Nhật' },
                 ]}
                 value={bulkAddDay}
                 onValueChange={(val) => setBulkAddDay(val || '1')}
                 placeholder="Chọn ngày"
                 searchPlaceholder="Tìm ngày..."
               />
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="text-sm font-medium">Khung Giờ Bắt Đầu</label>
                 <Input type="time" value={bulkAddStartTime} onChange={(e) => setBulkAddStartTime(e.target.value)} required />
               </div>
               <div>
                 <label className="text-sm font-medium">Khung Giờ Kết Thúc</label>
                 <Input type="time" value={bulkAddEndTime} onChange={(e) => setBulkAddEndTime(e.target.value)} required />
               </div>
             </div>
             
             <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsBulkAddOpen(false)}>Hủy</Button>
                <Button type="submit">Tạo Lịch Định Kỳ</Button>
             </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>


    </div>
  );
}
