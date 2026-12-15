import React,{useEffect,useMemo,useState} from "react";
import {requireSupabase,formatThaiDateTime} from "../../core.js";
import {repairDuration} from "../lib/repairTime.js";
import {Loading,ErrorState,Empty} from "../components/UI.jsx";
const columns="id,record_no,machine_id,machine_no_snapshot,symptom,cause,action_taken,started_at,finished_at,loss_time_min,time_missing,status";
function inspect(rows){
  const keys=new Map();
  for(const r of rows){if(!r.machine_id||!r.started_at||!r.finished_at||!r.symptom||r.time_missing)continue;const k=JSON.stringify([r.machine_id,r.started_at,r.finished_at,r.symptom.trim().toLowerCase()]);keys.set(k,(keys.get(k)||0)+1);r.duplicateKey=k;}
  return rows.map(r=>{const issues=[];const n=repairDuration(r.started_at,r.finished_at);
    if(r.time_missing||n===null)issues.push("เวลาไม่ครบ/ไม่ถูกต้อง");
    else if(r.loss_time_min==null||Math.abs(Number(r.loss_time_min)-n)>1)issues.push("Loss Time ไม่ตรง");
    if(!r.machine_id)issues.push("ไม่มี Machine ID");
    if(!r.symptom?.trim()||!r.cause?.trim()||!r.action_taken?.trim())issues.push("รายละเอียดไม่ครบ");
    if(r.duplicateKey&&keys.get(r.duplicateKey)>1)issues.push("อาจซ้ำ");
    return {...r,issues};});
}
function csvCell(v){let s=String(v??"");if(/^[\s\u0000-\u001f]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
export default function DataQuality({go}){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[filter,setFilter]=useState("issues"),[search,setSearch]=useState(""),[page,setPage]=useState(0);
 async function load(){setLoading(true);setError("");try{const sb=requireSupabase(),all=[];for(let offset=0;;offset+=500){const {data,error}=await sb.from("repair_reports").select(columns).is("deleted_at",null).order("id").range(offset,offset+499);if(error)throw error;all.push(...(data||[]));if(!data||data.length<500)break;}setRows(inspect(all));setPage(0);}catch(e){setError(e.message||"โหลดข้อมูลไม่สำเร็จ")}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 const bad=rows.filter(r=>r.issues.length).length;
 const filtered=useMemo(()=>rows.filter(r=>(filter==="all"||r.issues.length)&&[r.record_no,r.machine_no_snapshot,r.symptom,...r.issues].join(" ").toLowerCase().includes(search.trim().toLowerCase())),[rows,filter,search]);
 function download(){const keys=["id","record_no","machine_no_snapshot","started_at","finished_at","loss_time_min","symptom","cause","action_taken","status","issues"];const body=[keys.map(csvCell).join(","),...filtered.map(r=>keys.map(k=>csvCell(k==="issues"?r.issues.join("; "):r[k])).join(","))].join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF",body],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="maintenance-data-quality.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section className="admin-section-card data-quality"><div className="section-title"><div><h2>Data Quality Center</h2><p>ตรวจสอบรายงานที่ยังไม่ถูกลบ · ไม่แก้ไขข้อมูลอัตโนมัติ</p></div><button className="btn ghost" onClick={load} disabled={loading}>รีเฟรช</button></div>{loading?<Loading/>:error?<ErrorState message={error} onRetry={load}/>:<><div className="dq-metrics"><div><small>รายงานที่เข้าถึงได้</small><b>{rows.length}</b></div><div><small>ควรตรวจสอบ</small><b>{bad}</b></div><div><small>ผ่านกฎเบื้องต้น</small><b>{rows.length-bad}</b></div></div><div className="dq-toolbar"><input className="input" placeholder="ค้นหาเลขรายงาน / เครื่อง / อาการ" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/><select className="input" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}><option value="issues">เฉพาะรายการที่ควรตรวจสอบ</option><option value="all">ทุกข้อมูล</option></select><button className="btn primary" onClick={download}>Export CSV</button><button className="btn ghost" onClick={()=>go?.("repair")}>เปิดประวัติเพื่อแก้ไข</button></div><p className="repair-time-help">รายการที่อาจซ้ำเป็นเพียงข้อสังเกต ไม่ใช่ข้อสรุปว่าต้องลบข้อมูล ค้นหาด้วยเลขรายงานในหน้าประวัติเพื่อแก้ไขตามสิทธิ์</p>{!filtered.length?<Empty title="ไม่พบรายการตามตัวกรอง"/>:<div className="table-wrap"><table className="table"><thead><tr><th>เลขรายงาน</th><th>เครื่อง</th><th>เริ่ม – เสร็จ</th><th>Loss (min)</th><th>ผลตรวจ</th></tr></thead><tbody>{filtered.slice(page*30,page*30+30).map(r=><tr key={r.id}><td>{r.record_no||r.id}</td><td>{r.machine_no_snapshot||"—"}</td><td>{formatThaiDateTime(r.started_at)}<br/>{formatThaiDateTime(r.finished_at)}</td><td>{r.loss_time_min??"—"}</td><td>{r.issues.join(" · ")||"ผ่าน"}</td></tr>)}</tbody></table></div>}<div className="dq-toolbar"><button className="btn ghost" disabled={!page} onClick={()=>setPage(p=>p-1)}>ก่อนหน้า</button><span>{filtered.length} รายการ · หน้า {page+1}/{Math.max(1,Math.ceil(filtered.length/30))}</span><button className="btn ghost" disabled={(page+1)*30>=filtered.length} onClick={()=>setPage(p=>p+1)}>ถัดไป</button></div></>}</section>;
}
