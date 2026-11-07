import 'server-only';
import { createAdminClient } from '@/lib/supabase/service';
function mailConfiguration() {
 if(process.env.VERCEL_ENV!=='production'||process.env.CONSULTATIONS_EMAIL_ENABLED!=='true')return 'disabled';
 const sender=process.env.CSAT_EMAIL_FROM;
 if(!sender||sender.length>254||/[\r\n]/.test(sender)||!process.env.RESEND_API_KEY)return 'unconfigured';
 return null;
}
export async function sendConsultationEmail(requestId:string,deadline=Date.now()+20000) {
 // Explicit release switches: local and Vercel previews can never send real email.
 const configuration=mailConfiguration();if(configuration)return {state:configuration};
 const sender=process.env.CSAT_EMAIL_FROM!,key=process.env.RESEND_API_KEY!;
 if(Date.now()+18000>deadline)return {state:'deferred'};
 const db=createAdminClient();
 const claim=await db.rpc('claim_consultation_email',{p_id:requestId,p_sender:sender}).abortSignal(AbortSignal.timeout(3000));
 if(claim.error)throw new Error('Email claim failed');
 if(!claim.data)return {state:'not_claimed'};
 const job=claim.data as {lease_id:string;payload:Record<string,unknown>};
 let provider:string|null=null,error:string|null=null;
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`csat-consultation-${requestId}`},body:JSON.stringify(job.payload),signal:AbortSignal.timeout(10000)});
  const body=await response.json().catch(()=>null);
  if(response.ok&&typeof body?.id==='string'&&body.id.trim())provider=body.id;
  else error=response.ok?'provider_invalid_response':`provider_http_${response.status}`;
 }catch{error='transport_uncertain';}
 const finished=await db.rpc('finish_consultation_email',{p_id:requestId,p_lease:job.lease_id,p_provider:provider,p_error:error}).abortSignal(AbortSignal.timeout(4000));
 if(finished.error||!finished.data)throw new Error('Email result persistence failed');
 return {state:provider?'accepted':'failed'};
}

export async function processConsultationEmails(deadline=Date.now()+50000) {
 const configuration=mailConfiguration();if(configuration)return {state:configuration};
 const result=await createAdminClient().rpc('pending_consultation_emails',{p_limit:20}).abortSignal(AbortSignal.timeout(3000));
 if(result.error||!Array.isArray(result.data))throw new Error('Email queue unavailable');
 const counts={accepted:0,failed:0,not_claimed:0,deferred:0};
 for(const id of result.data as string[]){
  if(Date.now()+18000>deadline){counts.deferred++;break;}
  try{
   const sent=await sendConsultationEmail(id,deadline);
   if(sent.state in counts)counts[sent.state as keyof typeof counts]++;
  }catch{counts.failed++;}
  // Keep sequential sends below the provider's default per-second request rate.
  await new Promise(resolve=>setTimeout(resolve,600));
 }
 return {state:'processed',...counts};
}
