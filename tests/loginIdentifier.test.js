import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyLoginIdentifier, normalizeEmailOtp, isInvalidProfileSession, verifyExistingEmailSession} from '../src/lib/loginIdentifier.js';
test('employee code preserves leading zeroes',()=>assert.deepEqual(classifyLoginIdentifier(' 001234 '),{kind:'employee',value:'001234'}));
test('email normalized',()=>assert.deepEqual(classifyLoginIdentifier(' Admin@Example.com '),{kind:'email',value:'admin@example.com'}));
test('internal placeholder email rejected',()=>assert.throws(()=>classifyLoginIdentifier('123456@example.local')));
test('invalid and legacy username rejected',()=>{for(const s of ['', 'admin', '123', '12x45', 'a@b'])assert.throws(()=>classifyLoginIdentifier(s));});

test('OTP preserves leading zero and rejects invalid input',()=>{assert.equal(normalizeEmailOtp(' 012345 '),'012345');for(const v of ['','1234','abc123','12345678901'])assert.throws(()=>normalizeEmailOtp(v));});
test('OTP verification requires actual auth session and normalizes email',async()=>{const session={access_token:'mock'};let request;const auth={verifyOtp:async p=>{request=p;return {data:{session},error:null}}};assert.equal(await verifyExistingEmailSession(auth,' ADMIN@EXAMPLE.COM ','012345'),session);assert.deepEqual(request,{email:'admin@example.com',token:'012345',type:'email'});});
test('OTP errors do not create a session',async()=>{await assert.rejects(verifyExistingEmailSession({verifyOtp:async()=>({data:{session:null},error:{message:'invalid'}})},'admin@example.com','123456'));});
test('employee code cannot be used as OTP email',async()=>{let called=false;await assert.rejects(verifyExistingEmailSession({verifyOtp:async()=>{called=true}},'680470','123456'));assert.equal(called,false);});
test('transient profile errors keep valid session and invalid roles fail closed',()=>{for(const code of ['AUTH_TIMEOUT','NETWORK_ERROR','PGRST000'])assert.equal(isInvalidProfileSession({code}),false);for(const code of ['PROFILE_NOT_FOUND','PROFILE_DISABLED','PGRST301','PGRST303'])assert.equal(isInvalidProfileSession({code}),true);});
