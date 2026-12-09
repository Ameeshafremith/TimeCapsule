import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../utils/capsuleLifecycle.js', import.meta.url), 'utf8');
const {getCapsuleStatus, parseCapsules} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const c = {id:'1', title:'Future', message:'Hello', openingDate:'2030-01-01T00:00:00.000Z', opened:false};
const due = Date.parse(c.openingDate);

assert.equal(getCapsuleStatus(c,due-1),'locked');
assert.equal(getCapsuleStatus(c,due),'available');
assert.equal(getCapsuleStatus({...c,opened:true},due-1),'opened');
assert.equal(getCapsuleStatus({...c,openingDate:'bad'},due),'locked');
assert.deepEqual(parseCapsules(JSON.stringify([c])),[c]);
assert.deepEqual(parseCapsules(null),[]);
assert.throws(()=>parseCapsules(JSON.stringify([c,c])));
assert.throws(()=>parseCapsules(JSON.stringify([{...c,openingDate:'bad'}])));
assert.throws(()=>parseCapsules(JSON.stringify([{...c,memoryIds:[42]}])));
console.log('9 lifecycle and validation assertions passed');
