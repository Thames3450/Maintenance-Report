import test from 'node:test';import assert from 'node:assert/strict';import {monthWindow,metrics,parseCSV} from '../src/lib/maintenanceAnalytics.js';
test('Bangkok month boundary',()=>assert.equal(new Date(monthWindow('2026-12')[0]).toISOString(),'2026-11-30T17:00:00.000Z'));
test('cross month clipped and overlap merged',()=>{const [a,b]=monthWindow('2026-12');const r=(x,y)=>({started_at:new Date(a+x*3600000).toISOString(),finished_at:new Date(a+y*3600000).toISOString()});const k=metrics([r(-2,2),r(1,3)],a,b);assert.equal(k.down,3);assert.equal(k.failures,1);assert.equal(k.mttr,120)});
test('no failure is undefined MTBF',()=>{const [a,b]=monthWindow('2026-12');assert.equal(metrics([],a,b).mtbf,null)});
test('CSV handles BOM and escaped quotes',()=>assert.deepEqual(parseCSV('\uFEFFid,is_active\r\n"a""b",true\r\n'),[['id','is_active'],['a"b','true']]));
test('invalid CSV rejected',()=>assert.throws(()=>parseCSV('"open')));
