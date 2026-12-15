# MVR Smart Maintenance v3.0.6

ฐาน: v3.0.4 Release Candidate. ไม่มีการเปลี่ยนแปลงฐานข้อมูล, RLS, Edge Functions, ข้อมูลพนักงาน หรือสิทธิ์ Admin. ไม่ต้องตั้งค่า Google OAuth.

## การเข้าใช้งาน
- ช่าง/หัวหน้างาน: ใช้รหัสพนักงานตามระบบเดิม
- Admin: ครั้งแรกกรอกอีเมลจริงที่เชื่อมกับบัญชี แล้วกรอกรหัส OTP จากอีเมล (ไม่ต้องกดลิงก์) หรือใช้ Magic Link เดิมหาก template ยังไม่เปลี่ยน
- เมื่อยืนยันตัวตนสำเร็จ Supabase จะจดจำ Session ในเบราว์เซอร์เดิมจนกว่าจะหมดอายุ ถูกเพิกถอน หรือออกจากระบบ ไม่ต้องกรอกรหัสพนักงานซ้ำ
- รหัสพนักงานเพียงอย่างเดียวไม่สามารถขอ Session Admin ได้ ข้อมูล Role ยังตรวจสอบจาก app_profiles
- ใช้การจดจำ Session เฉพาะอุปกรณ์ส่วนตัว อุปกรณ์ร่วมให้กดออกจากระบบ
- หากโหลด Profile ช้า สามารถกดลองใหม่ได้โดยไม่ล้าง Session อัตโนมัติ (กรณีถูกปิดบัญชีหรือไม่มี Profile จะยังปฏิเสธการเข้าถึง)

## ตั้งค่าอีเมล OTP ครั้งเดียว (ก่อน Deploy)
1. ใน Supabase Authentication > Emails > Templates > Magic Link สำรองข้อความเดิมไว้ก่อน
2. นำเนื้อหา EMAIL-OTP-TEMPLATE.html ไปใส่ในช่อง Body ของ Magic Link แล้ว Save (เปลี่ยนจากลิงก์เป็นรหัส OTP สำหรับผู้ที่เข้าด้วยอีเมลทุกคน)
3. ทดสอบกับ Admin บน localhost ให้ได้รับอีเมลรหัสและเข้า Dashboard ได้จริง ก่อนนำขึ้น main. ไม่ต้องส่งรหัส OTP ให้ผู้อื่น
4. หากไม่สำเร็จ ให้คืน template เดิม ระบบใหม่รองรับ Magic Link เดิมด้วย

## ทดสอบ/เผยแพร่
คัดลอก .env เดิมที่ใช้งานได้ (ห้าม commit secret), npm.cmd ci, npm.cmd test, npm.cmd run build, npm.cmd run dev. หลังทดสอบครบจึงคัดลอกไฟล์เข้า GitHub Repository เดิมโดยรักษา .git และ .env; ตรวจ diff ก่อน commit/push. GitHub Actions จะ deploy เมื่อ push main.

## ข้อจำกัด
ยังไม่เปลี่ยน Magic Link template ใน Supabase Production, ยังไม่ได้ทดสอบ OTP end-to-end หรือ Production Build. npm ci offline ไม่สำเร็จเพราะ dependency ไม่อยู่ใน cache. ไม่ใช่การเปิด Admin ด้วยรหัสพนักงานเพียงอย่างเดียวจากอุปกรณ์ที่ยังไม่ยืนยันตัวตน.
