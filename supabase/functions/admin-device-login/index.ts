import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.112.4";
const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS", "Content-Type":"application/json", "Cache-Control":"no-store"};
const reply = (status:number, body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers});
const denied = ()=>reply(401,{error:"อุปกรณ์ยังไม่ได้รับอนุญาต หรือหมดอายุ กรุณาตรวจสอบการอนุมัติ",code:"DEVICE_NOT_APPROVED"});
const sha256=async (token:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))), b=>b.toString(16).padStart(2,"0")).join("");
function serviceKey(){const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const k=JSON.parse(raw).default;if(k)return k}catch{}}return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 try{
  const body=await req.json();
  const code=String(body.employeeCode??"").trim();const token=String(body.deviceToken??"");
  if(!/^\d{4,16}$/.test(code)||! /^[a-f0-9]{64}$/.test(token))return denied();
  const url=Deno.env.get("SUPABASE_URL")||"", anon=Deno.env.get("SUPABASE_ANON_KEY")||"", secret=serviceKey();
  if(!url||!anon||!secret)return reply(503,{error:"ระบบอนุมัติอุปกรณ์ยังไม่พร้อม"});
  const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
  const sb=createClient(url,secret,opts);const client=createClient(url,anon,opts);
  const hash=await sha256(token);const now=new Date().toISOString();
  const {data:d,error:de}=await sb.from("admin_trusted_devices").select("profile_id,expires_at,revoked_at,last_used_at").eq("device_hash",hash).is("revoked_at",null).gt("expires_at",now).maybeSingle();
  if(de)return reply(503,{error:"ระบบอนุมัติอุปกรณ์ยังไม่พร้อม"});
  if(!d)return denied();
  const {data:p,error:pe}=await sb.from("app_profiles").select("id,employee_code,role,is_active,auth_user_id").eq("id",d.profile_id).eq("employee_code",code).eq("role","admin").eq("is_active",true).maybeSingle();
  if(pe||!p?.auth_user_id)return denied();
  if(d.last_used_at&&Date.now()-Date.parse(d.last_used_at)<15000)return reply(429,{error:"กรุณารอ 15 วินาทีก่อนลองอีกครั้ง"});
  let claim=sb.from("admin_trusted_devices").update({last_used_at:now}).eq("device_hash",hash).eq("profile_id",p.id).is("revoked_at",null).gt("expires_at",now);
  claim=d.last_used_at?claim.eq("last_used_at",d.last_used_at):claim.is("last_used_at",null);
  const {data:claimed,error:ce}=await claim.select("device_hash").maybeSingle();
  if(ce||!claimed)return denied();
  const {data:existing,error:ue}=await sb.auth.admin.getUserById(p.auth_user_id);
  const user=existing?.user;
  if(ue||!user?.email||!user.email_confirmed_at||user.id!==p.auth_user_id)return denied();
  const {data:link,error:le}=await sb.auth.admin.generateLink({type:"magiclink",email:user.email});
  if(le||link?.user?.id!==user.id||!link.properties?.hashed_token)return denied();
  const {data:signed,error:se}=await client.auth.verifyOtp({token_hash:link.properties.hashed_token,type:"email"});
  if(se||signed.user?.id!==user.id||!signed.session)return denied();
  return reply(200,{session:{access_token:signed.session.access_token,refresh_token:signed.session.refresh_token}});
 }catch{return reply(503,{error:"ระบบอนุมัติอุปกรณ์ยังไม่พร้อม"});}
});
