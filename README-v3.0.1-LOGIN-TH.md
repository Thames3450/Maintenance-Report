# v3.0.1 – Unified login (preview)

- หน้าเข้าสู่ระบบเดียว: ช่าง/หัวหน้างานใช้รหัสพนักงานตาม Edge Function เดิม; Admin ใช้อีเมลที่เชื่อมโยงกับ Auth และเปิดลิงก์ยืนยันตัวตนจากอีเมล ไม่ใช้รหัสผ่าน
- ไม่เปลี่ยน role, auth_user_id, RLS หรือ Edge Function ใด ๆ; ไม่สร้างบัญชีจากหน้า Login (`shouldCreateUser: false`). ระบบยังใช้ `loadMyProfile` ตรวจสอบ profile ที่เชื่อมกับ session และสถานะบัญชี.
- ไม่ให้รหัสพนักงานเพียงอย่างเดียวสร้าง Admin session เนื่องจากเป็นตัวระบุที่ผู้อื่นรู้ได้.
- ก่อน deploy ต้องให้ผู้ดูแลโครงการตรวจสอบว่า Admin profile เชื่อมกับบัญชี Auth ที่มีอีเมลจริงและเจ้าของรับอีเมลได้ ตรวจสอบ SMTP/email delivery, Email Magic Link template และ Redirect URLs ใน Authentication > URL Configuration ให้ตรงกับ URL เว็บจริง (และ Local หากใช้ทดสอบ). ถ้าใช้ template ที่ส่งตัวเลข OTP แทนลิงก์ ต้องปรับ template/flow ให้ตรงกันก่อน. ทดสอบการส่งลิงก์และสิทธิ์ด้วยบัญชีจริงบนสภาพแวดล้อมทดสอบก่อนนำขึ้น Production. บัญชี .local ไม่รองรับการรับอีเมล.
- ไม่ได้ deploy ขึ้น GitHub Pages หรือ Supabase; เก็บระบบเดิมไว้เป็น rollback. ฟังก์ชัน Admin login เดิมยังคงอยู่บน backend เพื่อไม่เปลี่ยนระบบ Production โดยไม่ทดสอบ; ไม่ถูกเรียกจากหน้า login ใหม่. หลังยืนยันวิธีใหม่ทำงานได้ ควรให้ผู้ดูแลยกเลิก endpoint เดิมและตรวจสอบการยืนยันตัวตนของบัญชีช่างแยกต่างหาก.
- คัดลอก .env จากเวอร์ชันก่อน แล้ว npm.cmd ci, npm.cmd test, npm.cmd run build, npm.cmd run dev. ใช้เฉพาะ publishable/anon key ใน .env ฝั่งหน้าเว็บ.
