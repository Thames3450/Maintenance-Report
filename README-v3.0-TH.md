# MVR Smart Maintenance v3.0.0 — Preview for UAT
ต่อยอด v2.38.0 โดยรักษาโมดูลเดิมและ Supabase เดิม

## เปิดระบบ Windows
1. แตก ZIP ในโฟลเดอร์ใหม่
2. Copy-Item .env.example .env (หรือคัดลอก .env จากเวอร์ชันที่ใช้งานได้ ห้าม commit .env)
3. npm.cmd ci
4. npm.cmd test
5. npm.cmd run dev
6. npm.cmd run build ก่อน deploy

## เพิ่มเมนู Admin
- Central Data: ค้นหาเครื่อง, เลือกหลายรายการ, เปลี่ยนสถานะ Active/Inactive, import/export CSV (id,is_active), preview และ confirm; update ทีละแถวพร้อมตรวจ updated_at และรายงานความสำเร็จ/ล้มเหลว ไม่ใช่ atomic transaction. Master Data อื่นใช้หน้าเดิม
- Audit Log: อ่าน repair_report_audit พร้อม Before/After, filter และ pagination. ไม่ใช่ audit log ของทุกตาราง และไม่รับประกันว่า audit เดิมจะไม่ถูกลบ
- Machine 360: ประวัติรายงาน, PM plan, IJ TPM, spare requests และ KPI ประมาณการรายเครื่อง
- Intelligence: Pareto ตามเครื่อง/อาการ, เวลาที่ทับช่วงเดือน, cumulative %, repeated groups. ไม่ใช่ downtime สุทธิเมื่อรายงานซ้อนกัน
- RCA & Improvement: บันทึก RCA และมาตรการลง kpi_improvement_actions. พบว่า live table เปิด RLS แต่ไม่มี policy. ไฟล์ supabase/review-only/v3-rca-admin-access.sql เป็น SQL เสนอสำหรับทดสอบบน staging เท่านั้น ยังไม่ถูกนำไปใช้จริง. ไม่เปิดสิทธิ์ anon และไม่ปิด RLS. ต้องทดสอบ Admin และ non-admin ก่อน deploy
- Shared UI: สี spacing focus และ navigation ใหม่; ไม่ได้ redesign ทุกหน้ารายละเอียด

## KPI
ใช้เดือนปฏิทินประเทศไทย UTC+7, ตัดช่วงเวลาซ่อมข้ามเดือนและรวม interval ที่ซ้อนกันใน Machine 360; สมมติ 24 ชม./วัน, ทุก report ที่เวลาถูกต้องเป็นเหตุการณ์ซ่อม ไม่ได้ยืนยันว่าเป็น breakdown หรือเครื่องหยุดจริง. MTBF แสดง — เมื่อไม่มีเหตุการณ์. MTTR ใช้ระยะเวลาของรายการที่เริ่มในเดือน (เต็มรายการ); รายงานเวลาหายไม่นับและแจ้งจำนวน. KPI เดิมยังไม่เปลี่ยน. ควรแยก planned/unplanned และ actual operating hours ก่อนใช้รายงานทางการ

## QA / ข้อจำกัด
- npm test 12/12 passed; JSX parse ของไฟล์ใหม่และ App ผ่าน TypeScript parser
- npm ci offline ไม่ผ่านเนื่องจาก dependency ไม่อยู่ใน cache; ยังไม่ได้ build และ browser E2E
- ตรวจ Schema และ RLS แบบอ่านอย่างเดียวจาก Production; ไม่เปลี่ยนข้อมูลหรือ policy
- หน้าจัดการใหม่จำกัด Admin ตาม UI และพึ่ง RLS ที่มีอยู่จริง; ต้องทดสอบบัญชีจริงก่อน deploy
- ควรสำรองข้อมูลและทดสอบ staging ก่อนการบันทึกหรือรัน SQL. Local ที่ใช้ .env เดิมจะเชื่อม Production จริง
- ยังไม่รวม import .xlsx โดยตรง, bulk edit รายงานซ่อม, audit ทุกตาราง, RCA workflow ปิดงาน, full UI redesign, performance benchmarking และ penetration test
