const storageKey = 'mvr-admin-device-v1';
const validCode = code => /^\d{4,16}$/.test(String(code));
const validSecret = token => /^[a-f0-9]{64}$/.test(String(token));
const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('');
export async function deviceHash(token, cryptoApi=globalThis.crypto) {
  if (!validSecret(token)) throw new Error('Invalid device credential');
  return toHex(new Uint8Array(await cryptoApi.subtle.digest('SHA-256',new TextEncoder().encode(token))));
}
export function readDevice(code, storage=globalThis.localStorage) {
  try {const d=JSON.parse(storage.getItem(storageKey)||'null');return d?.code===code&&validSecret(d.token)?d.token:null;} catch {return null;}
}
export async function prepareDevice(code, storage=globalThis.localStorage, cryptoApi=globalThis.crypto) {
  if (!validCode(code)) throw new Error('กรอกรหัสพนักงานก่อน');
  const token=readDevice(code,storage)||toHex(cryptoApi.getRandomValues(new Uint8Array(32)));
  storage.setItem(storageKey,JSON.stringify({code,token}));
  return deviceHash(token,cryptoApi);
}
export function forgetDevice(storage=globalThis.localStorage) {storage.removeItem(storageKey);}
// This SQL is executed only by a project owner in the Supabase SQL Editor.
// No credential is included, just its SHA-256 digest.
export function deviceApprovalSql(code,hash){
  if(!validCode(code)||!validSecret(hash))throw new Error('Invalid approval input');
  return `insert into public.admin_trusted_devices (device_hash, profile_id, label)\nselect '${hash}', id, 'Approved browser' from public.app_profiles\nwhere employee_code = '${code}' and role = 'admin' and is_active = true and auth_user_id is not null\non conflict (device_hash) do nothing\nreturning profile_id, expires_at;`;
}
