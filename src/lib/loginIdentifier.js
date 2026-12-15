export function classifyLoginIdentifier(value) {
  const input = String(value ?? '').trim();
  if (/^\d{4,16}$/.test(input)) return { kind: 'employee', value: input };
  if (input.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) && !/\.local$/i.test(input)) return { kind: 'email', value: input.toLowerCase() };
  throw new Error('กรอกรหัสพนักงาน 4–16 หลัก หรืออีเมลที่รับข้อความได้');
}

// An employee identifier alone never authenticates an administrator.
export function normalizeEmailOtp(value) {
  const token = String(value ?? '').trim();
  if (!/^\d{6,10}$/.test(token)) throw new Error('กรอกรหัส OTP ตัวเลขจากอีเมลให้ครบ');
  return token;
}
export function isInvalidProfileSession(error) {
  return ['PROFILE_NOT_FOUND','PROFILE_DISABLED','PGRST301','PGRST303'].includes(error?.code);
}
export async function verifyExistingEmailSession(auth, email, otp) {
  const identifier = classifyLoginIdentifier(email);
  if (identifier.kind !== 'email') throw new Error('กรอกอีเมลที่ผูกกับบัญชี');
  const { data, error } = await auth.verifyOtp({email: identifier.value, token: normalizeEmailOtp(otp), type:'email'});
  if (error || !data?.session) throw new Error('รหัส OTP ไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบรหัสล่าสุดหรือส่งรหัสใหม่');
  return data.session;
}
