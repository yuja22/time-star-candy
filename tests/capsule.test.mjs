import test from 'node:test';
import assert from 'node:assert/strict';
import { countdown, OPEN_AT, QUESTIONS, newDraft } from '../src/capsule.ts';
test('countdown uses Korean date, not local timezone',()=>{assert.deepEqual(countdown(Date.parse(OPEN_AT)-90061000),{dday:'D-2',days:1,hours:1,minutes:1,seconds:1})});
test('countdown never becomes negative',()=>{assert.deepEqual(countdown(Date.parse(OPEN_AT)+5000),{dday:'D-DAY',days:0,hours:0,minutes:0,seconds:0})});
test('drafts are independent and empty',()=>{const a=newDraft();const b=newDraft();assert.equal(a.length,QUESTIONS.length);a[0]='sample';assert.equal(b[0],'')});
test('filled questions each make one candy, empty input is a labelled demo',async()=>{
  const {previewCandies}=await import('../src/capsule.ts');
  assert.deepEqual(previewCandies(['sample','',' ','test','']),{flavors:[0,3],example:false});
  assert.deepEqual(previewCandies(newDraft()),{flavors:[0,1,2,3,4],example:true});
});
