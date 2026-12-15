export function classifyLoginIdentifier(value) {
  const input = String(value ?? '').trim();
  if (/^\d{4,16}$/.test(input)) return { kind: 'employee', value: input };
  if (input.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) && !/\.local$/i.test(input)) return { kind: 'email', value: input.toLowerCase() };
  throw new Error('กรอกรหัสพนักงาน 4–16 หลัก หรืออีเมลที่รับข้อความได้');
}
