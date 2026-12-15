import { ModernIcon } from "./components/ModernIcon.jsx";
import React, { useEffect, useMemo, useState } from "react";
import {
  isConfigured, loadMyProfile, requestEmailLogin, verifyEmailLoginCode, loginTechnician, loginApprovedDevice, requireSupabase, resetLocalSession, signOut,
  formatThaiDate, localDateISO, localDayStartUTC, localNextDayStartUTC
} from "../core.js";
import { prepareDevice, forgetDevice, readDevice, deviceApprovalSql } from "./lib/trustedDevice.js";
import { classifyLoginIdentifier, isInvalidProfileSession } from "./lib/loginIdentifier.js";
import { Icon, Loading, ErrorState } from "./components/UI.jsx";
import RepairModule from "../repair.js";
import PMModule from "../pm.js";
import AdminModule from "../admin.js";
import CommandCenter from "./modules/command_center.jsx";
import WorkBoard from "./modules/work_board.jsx";
import TeamManagement from "./modules/team_management.jsx";
import MyWorkspace from "./modules/my_workspace.jsx";
import SpareRequests from "./modules/spare_requests.jsx";
import NotificationsModule from "./modules/notifications.jsx";

import {CentralData,AuditCenter,MachineProfile,Intelligence,RCA} from "./modules/enterprise.jsx";

const TECH_NAV=[
  {key:"repair",label:"กรอกรายงาน",icon:"report"},
  {key:"history",label:"ประวัติ",icon:"history"},
  {key:"pm",label:"งาน PM",icon:"pm"},
  {key:"spare",label:"ขออะไหล่",icon:"spare"},
  {key:"notify",label:"แจ้งเตือน",icon:"bell"}
];
const SUPERVISOR_NAV=[
  {key:"history",label:"ประวัติงานซ่อม",icon:"history"},
  {key:"spare",label:"ประวัติอะไหล่",icon:"spare"}
];
const ADMIN_NAV=[
  {key:"home",label:"Command Center",sub:"ศูนย์ควบคุม",icon:"dashboard",group:"CONTROL"},
  {key:"work",label:"Work Board",sub:"กระดานมอบหมายงาน",icon:"checklist",group:"CONTROL"},
  {key:"team",label:"Team Management",sub:"จัดการทีมช่าง",icon:"team",group:"PEOPLE"},
  {key:"mywork",label:"My Workspace",sub:"งานของฉัน",icon:"user",group:"PEOPLE"},
  {key:"repair",label:"Repair Reports",sub:"รายงานซ่อม",icon:"report",group:"MAINTENANCE"},
  {key:"spare",label:"Spare Requests",sub:"รวบรวมความต้องการอะไหล่",icon:"spare",group:"MAINTENANCE"},
  {key:"pm",label:"PM / TPM",sub:"แผนบำรุงรักษา",icon:"pm",group:"MAINTENANCE"},
  {key:"notify",label:"Notifications",sub:"การแจ้งเตือนมือถือ",icon:"bell",group:"SYSTEM"},
  {key:"machine360",label:"Machine 360°",sub:"ข้อมูลรายเครื่อง",icon:"repair",group:"MAINTENANCE"},
  {key:"intelligence",label:"Intelligence",sub:"วิเคราะห์ข้อมูล",icon:"dashboard",group:"CONTROL"},
  {key:"rca",label:"RCA & Improvement",sub:"สาเหตุและมาตรการ",icon:"checklist",group:"CONTROL"},
  {key:"central",label:"Central Data",sub:"จัดการข้อมูลหลายรายการ",icon:"admin",group:"SYSTEM"},
  {key:"audit",label:"Audit Log",sub:"ประวัติแก้ไขรายงาน",icon:"history",group:"SYSTEM"},
  {key:"admin",label:"Data Management",sub:"จัดการข้อมูลและระบบ",icon:"admin",group:"SYSTEM"}
];

function useHashRoute(){
  const get=()=>location.hash.replace(/^#\/?/,"")||"home";
  const [route,setRoute]=useState(get);
  useEffect(()=>{const h=()=>setRoute(get());addEventListener("hashchange",h);return()=>removeEventListener("hashchange",h)},[]);
  const go=(key)=>{location.hash=`#/${key}`};
  return [route,go];
}

function Login({notice=""}){
  const [code,setCode]=useState(""),[email,setEmail]=useState(""),[otp,setOtp]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[info,setInfo]=useState("");
  const [deviceId,setDeviceId]=useState("");
  async function registerDevice(){setError("");setInfo("");try{setDeviceId(await prepareDevice(code.trim()));}catch(e){setError(e.message||"ไม่สามารถลงทะเบียนอุปกรณ์ได้")}}
  async function submit(e){
    e.preventDefault();setError("");setInfo("");setBusy(true);
    try{
      if(email){await verifyEmailLoginCode(email,otp);return}
      const identifier=classifyLoginIdentifier(code);
      if(identifier.kind==="employee") {
        const secret=readDevice(identifier.value);
        if(secret) await loginApprovedDevice(identifier.value,secret);
        else await loginTechnician(identifier.value);
      }
      else {
        await requestEmailLogin(identifier.value);
        setEmail(identifier.value);setOtp("");
        setInfo("เปิดอีเมลฉบับล่าสุดแล้วกรอกรหัส OTP ด้านล่าง หากอีเมลมีเฉพาะลิงก์ สามารถใช้ลิงก์เดิมได้");
      }
    }
    catch(err){setError(err.message||"เข้าสู่ระบบไม่สำเร็จ")}
    finally{setBusy(false)}
  }
  async function resend(){setBusy(true);setError("");setInfo("");try{await requestEmailLogin(email);setOtp("");setInfo("กรุณาตรวจสอบอีเมลฉบับล่าสุด (รวมถึง Spam)")}catch(err){setError(err.message||"ส่งอีเมลไม่สำเร็จ")}finally{setBusy(false)}}
  function back(){setEmail("");setOtp("");setError("");setInfo("")}
  return <div className="auth-page"><div className="auth-card">
    <div className="auth-brand"><div className="auth-mark"><Icon name="repair" size={30}/></div><div><h1>MVR Smart Maintenance</h1><small>MAINTENANCE MANAGEMENT SYSTEM</small></div></div>
    <span className="auth-badge">Employee Access</span>
    <h2 className="auth-title">{email?"ยืนยันตัวตน":"เข้าสู่ระบบ"}</h2>
    <p className="auth-desc">{email?`ใช้รหัสจากอีเมล ${email} เพื่อยืนยันบัญชี` : "กรอกรหัสพนักงานเพื่อเข้าสู่ระบบ ผู้ดูแลระบบลงทะเบียนอุปกรณ์ครั้งแรกแล้วใช้รหัสพนักงานได้ ไม่ต้องเปิดอีเมล"}</p>
    <form onSubmit={submit}>
      {email?<><label htmlFor="login-otp">รหัส OTP จากอีเมล</label><input id="login-otp" className="auth-input mono" value={otp} onChange={e=>{setOtp(e.target.value.replace(/[^0-9]/g,"").slice(0,10));setError("")}} inputMode="numeric" autoComplete="one-time-code" placeholder="กรอกรหัสที่ได้รับ" required disabled={busy}/></>:<><label htmlFor="login-identifier">รหัสพนักงาน / อีเมล</label><input id="login-identifier" className="auth-input" value={code} onChange={e=>{setCode(e.target.value);setDeviceId("");setError("");setInfo("")}} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="รหัสพนักงาน หรืออีเมล" required disabled={busy}/></>}
      {notice&&!email&&<div className="auth-notice"><Icon name="warning" size={17}/><span>{notice}</span></div>}
      {error&&<div className="auth-error" role="alert">{error}{!email&&/^\d{4,16}$/.test(code.trim())?<p>หากเป็นผู้ดูแลระบบ ให้ลงทะเบียนอุปกรณ์และอนุมัติใน Dashboard ก่อน</p>:null}</div>}
      {info&&<div className="auth-notice" role="status">{info}</div>}
      <button className="auth-submit" disabled={busy}>{busy?"กำลังตรวจสอบ…":email?"ยืนยันรหัส":"เข้าสู่ระบบ"}</button>
      {email&&<div className="auth-otp-actions"><button type="button" onClick={back} disabled={busy}>เปลี่ยนอีเมล</button><button type="button" onClick={resend} disabled={busy}>ส่งรหัสใหม่</button></div>}
    </form>
    {!email&&/^\d{4,16}$/.test(code.trim())&&<div className="auth-otp-actions" style={{flexWrap:"wrap",gap:8}}><button type="button" onClick={registerDevice} disabled={busy}>ลงทะเบียนอุปกรณ์ Admin</button>{readDevice(code.trim())&&<button type="button" onClick={()=>{forgetDevice();setDeviceId("");setError("");setInfo("ลืมอุปกรณ์นี้แล้ว")}}>ลืมอุปกรณ์</button>}</div>}
    {deviceId&&<div className="auth-notice" style={{display:"block",overflowWrap:"anywhere"}}><p>รหัสอนุมัติอุปกรณ์ (ไม่ใช่รหัสลับ)</p><code>{deviceId}</code><p>คัดลอกคำสั่งด้านล่างไปวางใน Supabase SQL Editor และกด Run หนึ่งครั้ง จากนั้นกลับมากดเข้าสู่ระบบ</p><button type="button" className="btn ghost" onClick={()=>navigator.clipboard.writeText(deviceApprovalSql(code.trim(),deviceId)).then(()=>setInfo("คัดลอกคำสั่ง SQL แล้ว")).catch(()=>setError("คัดลอกไม่สำเร็จ ให้เลือกข้อความด้านบน"))}>คัดลอกคำสั่งอนุมัติ SQL</button><a className="btn ghost" href="https://supabase.com/dashboard/project/hftlogubohbjiivcvkut/sql/new" target="_blank" rel="noopener noreferrer">เปิด SQL Editor</a></div>}
    <p className="auth-foot">Supabase Auth · Row Level Security · Private Storage</p>
  </div></div>;
}

function Home({profile,go}){
  const [state,setState]=useState({loading:true,error:"",stats:null});
  const admin=profile.role==="admin";
  async function load(){
    setState({loading:true,error:"",stats:null});
    try{
      const sb=requireSupabase(),today=localDateISO(),todayStart=localDayStartUTC(today),tomorrowStart=localNextDayStartUTC(today),soon=new Date();
      soon.setDate(soon.getDate()+7);const soonISO=localDateISO(soon);
      const [repToday,repOpen,pmToday,pmSoon,pmIssue]=await Promise.all([
        sb.from("repair_reports").select("id",{count:"exact",head:true}).is("deleted_at",null).gte("started_at",todayStart).lt("started_at",tomorrowStart),
        sb.from("repair_reports").select("id",{count:"exact",head:true}).is("deleted_at",null).in("status",["no_parts","follow_up"]),
        sb.from("pm_schedule").select("id",{count:"exact",head:true}).eq("due_date",today),
        sb.from("pm_schedule").select("id",{count:"exact",head:true}).gte("due_date",today).lte("due_date",soonISO).eq("status","planned"),
        sb.from("pm_schedule").select("id",{count:"exact",head:true}).eq("overall_result","issue")
      ]);
      const errs=[repToday,repOpen,pmToday,pmSoon,pmIssue].map(x=>x.error).filter(Boolean);if(errs[0])throw errs[0];
      setState({loading:false,error:"",stats:{repairToday:repToday.count||0,pmToday:pmToday.count||0,today:(repToday.count||0)+(pmToday.count||0),pending:repOpen.count||0,abnormal:pmIssue.count||0,dueSoon:pmSoon.count||0}});
    }catch(e){setState({loading:false,error:e.message||"โหลดภาพรวมไม่สำเร็จ",stats:null})}
  }
  useEffect(()=>{load()},[]);
  if(state.loading)return <Loading/>;if(state.error)return <ErrorState message={state.error} onRetry={load}/>;
  const cards=admin?[
    ["repair","รายงานซ่อม","ดู ค้นหา แก้ไข และติดตามงานซ่อมทุกแผนก","report"],
    ["admin","เครื่องจักรและทีมช่าง","จัดการเครื่อง กลุ่มเครื่อง ช่าง และทีมตามแผนก","team"],
    ["pm","แผน PM / TPM","วางแผนและตรวจติดตามงาน Preventive Maintenance","pm"]
  ]:[
    ["repair","กรอกรายงานซ่อม","เลือกกลุ่มเครื่อง → Machine No. → ปัญหา → รายละเอียด","report"],
    ["pm","งาน PM / TPM","ดูงานวันนี้ สัปดาห์ เดือน ปี และทำ Checklist","pm"]
  ];
  return <div className="stack">
    <section className="hero"><div className="hero-kicker">MVR SMART MAINTENANCE · {formatThaiDate(new Date(),{weekday:"long"})}</div><h1>{admin?"Maintenance Control Center":`สวัสดี, ${profile.full_name}`}</h1><p>{admin?"ภาพรวมงานซ่อม PM/TPM เครื่องจักร และทีมช่างจากข้อมูลจริง":"เลือกงานที่ต้องทำและบันทึกข้อมูลหน้างานได้จากมือถือ"}</p><div className="hero-meta"><span className="hero-chip">{admin?"ผู้ดูแลระบบ":"ช่างซ่อมบำรุง"}</span><span className="hero-chip mono">{profile.departments?.dept_code||"-"}</span>{profile.shift&&<span className="hero-chip mono">Shift {profile.shift}</span>}</div></section>
    <div className="section-title"><div><h2>ภาพรวมวันนี้</h2><p>ข้อมูลตามสิทธิ์ของบัญชีและแผนก</p></div></div>
    <div className="kpi-grid"><div className="kpi-card"><div className="kpi-label">งานวันนี้</div><div className="kpi-value">{state.stats.today}</div><div className="kpi-sub">Repair {state.stats.repairToday} · PM {state.stats.pmToday}</div></div><div className="kpi-card warn"><div className="kpi-label">งานซ่อมค้าง</div><div className="kpi-value">{state.stats.pending}</div><div className="kpi-sub">ยังไม่เสร็จ</div></div><div className="kpi-card danger"><div className="kpi-label">PM พบปัญหา</div><div className="kpi-value">{state.stats.abnormal}</div><div className="kpi-sub">ต้องติดตาม</div></div><div className="kpi-card purple"><div className="kpi-label">ใกล้ครบกำหนด</div><div className="kpi-value">{state.stats.dueSoon}</div><div className="kpi-sub">ภายใน 7 วัน</div></div></div>
    <div className="section-title"><div><h2>{admin?"ศูนย์บริหารระบบ":"พื้นที่ทำงาน"}</h2><p>{admin?"Admin ไม่ต้องกรอกรายงานซ่อมของช่าง":"เมนูสำหรับงานหน้างานของคุณ"}</p></div></div>
    <div className="grid grid-2">{cards.map(([key,title,desc,icon])=><button key={key} className={`card menu-card ${key}`} onClick={()=>go(key)} style={{textAlign:"left"}}><div className="menu-card-top"><span className="menu-card-ico"><Icon name={icon}/></span><Icon name="chevron" size={18}/></div><div><h3>{title}</h3><p>{desc}</p></div><span className="menu-card-go">เปิดเมนู →</span></button>)}</div>
  </div>;
}


function AdminSidebar({route,profile,go,logout,open,onClose}){
  const groups=["CONTROL","PEOPLE","MAINTENANCE","SYSTEM"];
  const groupThai={CONTROL:"ควบคุมงาน",PEOPLE:"คนและงานของฉัน",MAINTENANCE:"งานซ่อมบำรุง",SYSTEM:"ระบบ"};
  return <>
    <button className={`admin-sidebar-backdrop ${open?"show":""}`} onClick={onClose} aria-label="ปิดเมนู"/>
    <aside className={`admin-sidebar ${open?"open":""}`}>
      <div className="admin-side-brand"><button onClick={()=>{go("home");onClose?.()}}><span className="brand-mark"><Icon name="repair" size={25}/></span><span><b>MVR Smart</b><small>MAINTENANCE</small></span></button></div>
      <div className="admin-side-scroll">{groups.map(g=><div className="admin-nav-group" key={g}><div className="admin-nav-group-label"><span>{g}</span><small>{groupThai[g]}</small></div>{ADMIN_NAV.filter(n=>n.group===g).map(n=><button key={n.key} className={route===n.key?"active":""} onClick={()=>{go(n.key);onClose?.()}}><span className="admin-nav-icon"><Icon name={n.icon} size={19}/></span><span className="admin-nav-copy"><b>{n.label}</b><small>{n.sub}</small></span></button>)}</div>)}</div>
      <div className="admin-side-user"><div className="avatar">{profile.full_name?.trim()?.slice(0,1)||"?"}</div><div><b>{profile.full_name}</b><small>Administrator · ผู้ดูแลระบบ</small></div><button onClick={logout} aria-label="ออกจากระบบ"><Icon name="logout" size={17}/></button></div>
    </aside>
  </>;
}

export default function App(){
  const [route,go]=useHashRoute(),[session,setSession]=useState(undefined),[profile,setProfile]=useState(null),[error,setError]=useState(""),[authNotice,setAuthNotice]=useState(""),[sidebarOpen,setSidebarOpen]=useState(false),[profileRetry,setProfileRetry]=useState(0);
  useEffect(()=>{if("serviceWorker" in navigator)navigator.serviceWorker.register(`${import.meta.env.BASE_URL||"./"}sw.js`,{scope:import.meta.env.BASE_URL||"./"}).catch(()=>{})},[]);
  useEffect(()=>{
    if(!isConfigured){setSession(null);return}
    let mounted=true;const sb=requireSupabase();
    sb.auth.getSession().then(({data,error})=>{if(!mounted)return;if(error){setSession(null);setAuthNotice("เซสชันเดิมใช้งานไม่ได้ กรุณาเข้าสู่ระบบใหม่");return}setSession(data.session||null)}).catch(()=>{if(mounted){setSession(null);setAuthNotice("ไม่สามารถตรวจสอบเซสชันเดิมได้ กรุณาเข้าสู่ระบบใหม่")}});
    const {data:sub}=sb.auth.onAuthStateChange((_e,s)=>{if(mounted)setSession(s||null)});
    return()=>{mounted=false;sub.subscription.unsubscribe()}
  },[]);
  useEffect(()=>{
    let ok=true;
    if(!session){setProfile(null);setError("");return()=>{ok=false}}
    setProfile(null);setError("");
    loadMyProfile({timeoutMs:8000}).then(p=>{if(!ok)return;if(!p){const e=new Error("ไม่พบโปรไฟล์ผู้ใช้งาน");e.code="PROFILE_NOT_FOUND";throw e}setProfile(p);setAuthNotice("")}).catch(async e=>{
      if(!ok)return;
      const stale=isInvalidProfileSession(e);
      if(stale){
        await resetLocalSession();
        if(ok){setProfile(null);setError("");setAuthNotice("ระบบล้างเซสชันเดิมให้แล้ว กรุณาเข้าสู่ระบบใหม่ด้วยรหัสพนักงานหรืออีเมลที่เชื่อมกับบัญชี");setSession(null);location.hash=""}
      }else{setError(e?.message||"โหลดสิทธิ์ผู้ใช้งานไม่สำเร็จ");setProfile(null)}
    });
    return()=>{ok=false}
  },[session?.user?.id,profileRetry]);
  const admin=profile?.role==="admin",supervisor=profile?.role==="supervisor";const allowed=useMemo(()=>supervisor?SUPERVISOR_NAV:(admin?ADMIN_NAV:TECH_NAV),[admin,supervisor]);
  useEffect(()=>{if(profile&&!allowed.some(n=>n.key===route))go(admin?"home":supervisor?"history":"repair")},[profile,route,admin,supervisor,allowed]);
  async function logout(){await signOut();location.hash=""}
  if(!isConfigured)return <div className="state"><div className="state-box"><h3>ยังไม่ได้ตั้งค่า Supabase</h3><p>ไม่พบค่าการเชื่อมต่อใน <span className="mono">.env</span></p></div></div>;
  if(session===undefined)return <Loading text="กำลังตรวจสอบเซสชัน…"/>;
  if(!session)return <Login notice={authNotice}/>;
  if(error)return <div><ErrorState message={error} onRetry={()=>setProfileRetry(x=>x+1)}/><button className="btn ghost" onClick={logout}>ออกจากระบบ</button></div>;
  if(!profile)return <Loading text="กำลังโหลดสิทธิ์ผู้ใช้งาน…"/>;
  const safeRoute=admin?route:supervisor?(["history","spare"].includes(route)?route:"history"):(["repair","history","pm","spare","notify"].includes(route)?route:"repair");
  const View=(safeRoute==="repair"||safeRoute==="history")?RepairModule:safeRoute==="pm"?PMModule:safeRoute==="admin"?AdminModule:safeRoute==="work"?WorkBoard:safeRoute==="team"?TeamManagement:safeRoute==="mywork"?MyWorkspace:safeRoute==="spare"?SpareRequests:safeRoute==="notify"?NotificationsModule:safeRoute==="central"?CentralData:safeRoute==="audit"?AuditCenter:safeRoute==="machine360"?MachineProfile:safeRoute==="intelligence"?Intelligence:safeRoute==="rca"?RCA:null;
  if(admin){
    return <div className="page admin-portal admin-shell">
      <AdminSidebar route={safeRoute} profile={profile} go={go} logout={logout} open={sidebarOpen} onClose={()=>setSidebarOpen(false)}/>
      <div className="admin-stage">
        <header className="admin-mobile-bar"><button className="admin-menu-btn" onClick={()=>setSidebarOpen(true)} aria-label="เปิดเมนู"><span/><span/><span/></button><div><b>{ADMIN_NAV.find(n=>n.key===safeRoute)?.label||"Command Center"}</b><small>{ADMIN_NAV.find(n=>n.key===safeRoute)?.sub||"ศูนย์ควบคุม"}</small></div><div className="avatar">{profile.full_name?.trim()?.slice(0,1)||"?"}</div></header>
        <main className="content admin-content">{safeRoute==="home"||!View?<CommandCenter profile={profile} go={go}/>:<View key={safeRoute} profile={profile} go={go} viewMode={safeRoute==="history"?"history":safeRoute==="repair"?"wizard":undefined}/>}</main>
      </div><div id="toast-root"/>
    </div>;
  }
  return <div className="page tech-portal"><header className="topbar"><button className="brand" onClick={()=>go(supervisor?"history":"repair")} style={{border:0,background:"transparent",padding:0,cursor:"pointer"}}><span className="brand-mark"><Icon name="repair" size={29}/></span><span className="brand-text"><span className="brand-title">MVR Smart Maintenance</span><span className="brand-sub">MAINTENANCE SYSTEM</span></span></button><nav className="desktop-nav" aria-label="เมนูงานซ่อมบำรุง">{allowed.map(n=><button key={n.key} className={safeRoute===n.key?"active":""} aria-current={safeRoute===n.key?"page":undefined} onClick={()=>go(n.key)}><ModernIcon name={n.icon} size={20}/><span>{n.label}</span></button>)}</nav><div className="top-actions"><div className="user-chip"><div className="avatar">{profile.full_name?.trim()?.slice(0,1)||"?"}</div><div><div className="user-name">{profile.full_name}</div><div className="user-meta">{supervisor?"Supervisor":"Technician"} · {profile.departments?.dept_code||"-"}{profile.shift?` · ${profile.shift}`:""}</div></div></div><button className="icon-btn" onClick={logout} aria-label="ออกจากระบบ"><ModernIcon name="logout" size={21}/></button></div></header>
  <main className="content"><View key={safeRoute} profile={profile} go={go} viewMode={safeRoute==="history"?"history":safeRoute==="repair"?"wizard":undefined}/></main>
  <nav className="bottom-nav" aria-label="เมนูงานซ่อมบำรุง">{allowed.map(n=><button key={n.key} className={safeRoute===n.key?"active":""} aria-current={safeRoute===n.key?"page":undefined} onClick={()=>go(n.key)}><span className="nav-ico"><ModernIcon name={n.icon} size={23}/></span><span>{n.label}</span></button>)}</nav><div id="toast-root"/></div>;

}
