# MVR Smart Maintenance v3.0.2 — Technician UI Refresh

ต่อยอดจาก ZIP v3.0.1-login-preview (Unified Login) ตามต้นแบบ UI สีขาว–น้ำเงิน ไม่เปลี่ยนข้อมูลจริงหรือระบบสิทธิ์

## สิ่งที่เปลี่ยน
- Technician / Supervisor shell: header, bottom navigation, outline icons และการจัดตำแหน่งเมนูบนมือถือ/แท็บเล็ต
- Repair wizard: แสดงครบ 6 ขั้นในแถวเดียว, ชื่อขั้นตอนปัจจุบัน, profile และแผนก, ค้นหาพร้อมล้างคำค้น, ไอคอนตามประเภทกลุ่มเครื่อง (ถ้ามีรูปจริงยังใช้รูปเดิม), ปุ่ม 48px และแถบปุ่มคงที่เหนือเมนูด้านล่าง
- กดเลือกกลุ่มและเครื่องแล้วไปขั้นถัดไปเช่นเดิม พร้อมเลื่อนกลับด้านบน; การตรวจสอบความครบถ้วนและการบันทึกรายงานยังคงใช้ logic เดิม
- คงฟอนต์ Sarabun, Theme สว่าง และเมนูเดิมทุกเมนู

## เปิดทดสอบ
1. แตกไฟล์ ZIP ในโฟลเดอร์ใหม่ (เก็บเวอร์ชันเดิมสำรอง)
2. คัดลอก `.env` จาก v3.0.1 ที่ใช้งานได้มายังโฟลเดอร์ที่มี `package.json` หากไม่มีให้ใช้ `.env.example` ตามวิธีเดิม
3. ใน PowerShell รัน `npm.cmd ci` และ `npm.cmd run dev`
4. เปิด URL ที่ Vite แสดง (ปกติ http://localhost:5173/) แล้วใช้บัญชีช่างเพื่อทดสอบ UI ใหม่
5. ก่อน Deploy ให้รัน `npm.cmd test` และ `npm.cmd run build`

## การตรวจสอบในสภาพแวดล้อมพัฒนา
- Existing Node unit tests: 16/16 ผ่าน
- TypeScript transpile syntax check: 20 JavaScript/JSX files, no syntax errors
- CSS syntax check: ผ่าน
- Chromium static layout fixture (ไม่ใช่ React runtime): 320, 375, 390, 430, 768 และ 1280 px; ไม่ล้นแนวนอน; 6 ขั้นอยู่แถวเดียว; ปุ่มล่างเหนือ bottom nav; รายการสุดท้ายเลื่อนขึ้นมาพ้นแถบปุ่มได้ (5 mobile/tablet widths)
- npm ci: ไม่สำเร็จเพราะ registry.npmjs.org DNS EAI_AGAIN; Production build จึงยังไม่ผ่านการตรวจสอบ (Vite ไม่ได้ติดตั้ง)
- ไม่ได้ทดสอบ React runtime, การบันทึก Supabase, หรือ Deploy GitHub Pages

## ทดสอบด้วยบัญชีจริงก่อน Release
- ช่าง: เลือกกลุ่ม/เครื่อง, ย้อนกลับ, ค้นหา/ล้างคำค้น, กรอก 6 ขั้น, วันที่ข้ามวัน, แนบรูป, ตรวจสอบก่อนบันทึก, เมนูประวัติ/PM/อะไหล่/แจ้งเตือน
- Admin: เข้าสู่ระบบด้วยอีเมลเหมือน v3.0.1, ตรวจสอบเมนูเดิม
- ทดสอบมือถือจริงรวมถึงคีย์บอร์ดและ safe area โดยระวังไม่สร้างรายงานทดสอบใน Production โดยไม่ตั้งใจ

## Backend
ไม่ได้เปลี่ยน core.js, Supabase functions, migration, auth, RLS, รายงานซ่อมเดิม หรือ config deployment และไม่ต้องรัน SQL เพิ่ม
