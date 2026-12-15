import test from 'node:test';import assert from 'node:assert/strict';import {repairInterval,bangkokTimestamp} from '../src/lib/repairTime.js';
const f=(a,b,c,d)=>repairInterval({repair_date:a,start_time:b,finish_date:c,end_time:d}).minutes;
test('same day',()=>assert.equal(f('2026-11-29','08:00','2026-11-29','09:30'),90));
test('overnight',()=>assert.equal(f('2026-11-29','08:00','2026-11-30','07:00'),1380));
test('multi day and month',()=>assert.equal(f('2026-11-29','08:00','2026-12-02','07:00'),4260));
test('year boundary',()=>assert.equal(f('2026-12-31','23:00','2027-01-01','01:00'),120));
test('reject inverted and missing dates',()=>{assert.equal(f('2026-11-29','08:00','2026-11-29','07:00'),null);assert.equal(f('2026-11-29','08:00','','07:00'),null)});
test('reject impossible dates',()=>assert.equal(bangkokTimestamp('2026-02-30','08:00'),null));
test('Bangkok independent of client timezone',()=>assert.equal(bangkokTimestamp('2026-11-29','08:00'),'2026-11-29T01:00:00.000Z'));
