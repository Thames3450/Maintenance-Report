# v3.0.7 — Approved Device Login

Admin ใช้รหัสพนักงานบนเบราว์เซอร์ที่อนุมัติแล้วเท่านั้น ไม่ต้องใช้ OTP/SMTP/Google Login

## เริ่มใช้งาน
1. แตก ZIP คัดลอก .env เดิม แล้ว npm.cmd ci / npm.cmd test / npm.cmd run build / npm.cmd run dev
2. ใช้บน URL ที่ต้องการจริง (localhost และ GitHub Pages ถือเป็นคนละ origin; อนุมัติแยกกัน)
3. กรอกรหัสพนักงานของ Admin แล้วกด 'ลงทะเบียนอุปกรณ์ Admin'
4. กด 'คัดลอกคำสั่งอนุมัติ SQL' แล้วเปิด SQL Editor ด้วยบัญชีเจ้าของ Supabase project กด Run คำสั่งที่คัดลอก; ต้องได้ 1 แถว
5. กลับมาที่เบราว์เซอร์เดิม กดเข้าสู่ระบบ ระบบส่งกุญแจอุปกรณ์ที่สุ่มให้เบราว์เซอร์ไปยืนยันกับ Edge Function (ไม่ส่งอีเมล)

ตาราง public.admin_trusted_devices และ Edge Function admin-device-login ถูกสร้างใน Supabase จริงในระหว่างการเตรียม release; ไม่ต้องรันไฟล์ SQL ใน review-only ซ้ำสำหรับ project เดิม. ยังไม่ได้อนุมัติอุปกรณ์ใดหรือทดสอบ Login จริง และยังไม่ได้ Deploy frontend. ใช้ .env เดิม ห้าม Commit .env หรือ secret key ขึ้น GitHub.

## ความปลอดภัยและข้อจำกัด
- รหัสพนักงานเป็น identifier เท่านั้น ไม่ใช่ credential ของ Admin. คีย์อุปกรณ์สุ่ม 256 บิต เก็บใน localStorage ของ origin นั้น; เก็บเฉพาะ SHA-256 digest บนฐานข้อมูล. คีย์อุปกรณ์เป็น bearer credential; ห้ามใช้เครื่องสาธารณะหรือคัดลอกข้อมูลเบราว์เซอร์ให้ผู้อื่น.
- อายุการอนุมัติ 30 วัน. เมื่อหมดอายุ กดลืมอุปกรณ์ และลงทะเบียนใหม่. หากลืมอุปกรณ์หรือล้าง browser storage ต้องอนุมัติใหม่. อุปกรณ์ที่ได้รับอนุมัติจะล็อกอินด้วยรหัสเดิมได้แม้ออกจากระบบ; ใช้เฉพาะอุปกรณ์ส่วนตัว.
- เจ้าของโปรเจกต์สามารถตั้ง revoked_at ใน Table Editor เพื่อหยุดการออก session ใหม่. Session ที่ออกแล้วต้องเพิกถอนแยกตาม Supabase Auth. การลืมอุปกรณ์ในเว็บเพียงลบคีย์จากเบราว์เซอร์ ไม่ได้เพิกถอน server-side.
- ไม่แก้ role, ไม่แก้รหัสผ่าน, ไม่สร้าง auth user โดยตั้งใจ, ไม่แก้ employee-code-login หรือ RLS ของตารางเดิม. Magic Link เดิมเป็นทางสำรอง.
- Unit tests ทดสอบการสร้าง/เก็บ device credential และการสร้างคำสั่งอนุมัติ ไม่ใช่ end-to-end. ต้องทดสอบ Production Build และ Admin/Technician Login จริงก่อน deploy.
