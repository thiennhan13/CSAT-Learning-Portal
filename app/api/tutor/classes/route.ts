import { NextResponse } from 'next/server';
import { z } from 'zod';
import { businessError, businessSession } from '@/lib/business-api';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const scheduledSession = z.object({
  date: z.iso.date(),
  start_time: time,
  end_time: time,
}).strict();
const identity = z.object({
  class_id: z.uuid(),
  requestId: z.uuid(),
});
const schema = z.discriminatedUnion('action', [
  identity.extend({
    action: z.literal('add_sessions'),
    sessions: z.array(scheduledSession).min(1),
  }).strict(),
  identity.extend({
    action: z.literal('cancel_sessions'),
    session_ids: z.array(z.uuid()).min(1),
  }).strict(),
]);

export async function POST(request: Request) {
  const session = await businessSession('tutor', request);
  if (session.response) return session.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thao tác hoặc lịch học không hợp lệ.' }, { status: 422 });
  }
  const { action, class_id, requestId, ...details } = parsed.data;
  const { data, error } = await session.supabase.rpc('manage_class', {
    p_action: action,
    p_class_id: class_id,
    p_data: details,
    p_request_id: requestId,
  });
  return error ? businessError(error) : NextResponse.json(data);
}
