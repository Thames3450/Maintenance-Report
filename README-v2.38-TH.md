# MVR Smart Maintenance v2.38.0 — Phase 1

ต่อยอด v2.37.2 โดยไม่เปลี่ยนโครงสร้างฐานข้อมูลหรือข้อมูล Production

## สิ่งที่เพิ่ม
- Repair Wizard: วันที่เริ่มและวันที่เสร็จแยกกัน, คำนวณเวลาต่อเนื่องตามเวลาไทย, ไม่เดาวันถัดไป, ปฏิเสธเวลาสิ้นสุดก่อนเริ่ม
- Review และ History: แสดงวันที่ทั้งสองเมื่อซ่อมข้ามวัน
- Admin > Data Management > คุณภาพข้อมูล: อ่านรายงานที่ไม่ถูกลบผ่าน RLS เดิม, ตรวจเวลาขาด/ผิด, Loss Time ไม่ตรง, Machine ID ขาด, รายละเอียดขาด และรายการอาจซ้ำ; ค้นหา แบ่งหน้า Export CSV ตามตัวกรอง เปิดประวัติเพื่อแก้ไขด้วยสิทธิ์เดิม
- ไม่แก้ไขข้อมูลผิดปกติโดยอัตโนมัติ; CSV ไม่ใช่ไฟล์สำรองฐานข้อมูล

## เปิดใช้งาน
ใช้การตั้งค่า Supabase เดิม (.env ตาม .env.example หรือการตั้งค่าเดิมของโปรเจกต์)
```powershell
npm.cmd ci
npm.cmd test
npm.cmd run dev
npm.cmd run build
```

## QA และข้อจำกัด
- Node unit tests 7 กรณีผ่าน; ตรวจ syntax JSX ของไฟล์หลักที่แก้ไขผ่าน TypeScript parser
- ยังไม่ได้ยืนยัน Vite build เนื่องจากติดตั้ง dependency ในสภาพแวดล้อมนี้ไม่สำเร็จ และยังไม่ได้ทดสอบ login/บันทึกจริงกับ Production
- ก่อน deploy ให้ทดสอบบัญชีช่างและ admin ในสภาพแวดล้อมทดสอบ รวมทั้ง RPC/trigger คำนวณ loss_time_min และสิทธิ์ RLS
- KPI SQL เดิมยังไม่เปลี่ยน; การจัดสรร downtime ข้ามเดือนและ downtime ที่ไม่ต่อเนื่องต้องทบทวนก่อนใช้งาน KPI รุ่นใหม่
- ยังไม่รวม Machine 360, Bulk edit/import, recycle bin, redesign ทุกหน้า, RCA, KPI redesign และการปรับ backend; เป็นงานระยะถัดไป
