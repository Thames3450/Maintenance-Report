import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyLoginIdentifier} from '../src/lib/loginIdentifier.js';
test('employee code preserves leading zeroes',()=>assert.deepEqual(classifyLoginIdentifier(' 001234 '),{kind:'employee',value:'001234'}));
test('email normalized',()=>assert.deepEqual(classifyLoginIdentifier(' Admin@Example.com '),{kind:'email',value:'admin@example.com'}));
test('internal placeholder email rejected',()=>assert.throws(()=>classifyLoginIdentifier('123456@example.local')));
test('invalid and legacy username rejected',()=>{for(const s of ['', 'admin', '123', '12x45', 'a@b'])assert.throws(()=>classifyLoginIdentifier(s));});
