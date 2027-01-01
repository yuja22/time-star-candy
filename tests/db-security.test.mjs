import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';

test('private schema, authenticated RPC, PIN throttling, owner/admin policy and consent', async ()=>{
 const db=new PGlite({extensions:{pgcrypto}});
 try{
  // Minimal test stand-ins for Supabase-managed Auth tables + signed JWT claims.
  await db.exec(`
   create role anon; create role authenticated; create schema auth;
   create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
   create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id));
   create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb) $$;
   create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub','')::uuid $$;
  `);
  await db.exec(readFileSync(new URL('../supabase/migrations/001_private_storage.sql',import.meta.url),'utf8'));
  await db.exec(readFileSync(new URL('../supabase/migrations/002_secure_api.sql',import.meta.url),'utf8'));
  const A='11111111-1111-4111-8111-111111111111', B='22222222-2222-4222-8222-222222222222', M='33333333-3333-4333-8333-333333333333';
  const users=[A,B,M]; const sessions=['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-8ccc-cccccccccccc'];
  for(let i=0;i<users.length;i++){await db.query('insert into auth.users values($1,now())',[users[i]]);await db.query('insert into auth.sessions values($1,$2)',[sessions[i],users[i]]);}
  await db.query('insert into time_candy_private.admins(user_id) values($1)',[M]);
  const as=async (i, fresh=true)=>{await db.exec('reset role; set role authenticated'); await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:users[i],session_id:sessions[i],is_anonymous:false,amr:[{method:'otp',timestamp:Math.floor(Date.now()/1000)-(fresh?0:3600)}]})]);};
  const call=async (sql,args=[]) => (await db.query(sql,args)).rows[0]?.v;
  const answers=['sample one','','','',''];
  const save=async (a,consent,revision)=>call('select public.tc_save_letter($1::text[],0,$2,$3) v',[a,consent,revision]);
  await db.exec('set role anon');
  assert.equal((await call('select public.tc_status() v')).intake_enabled,false);
  await assert.rejects(db.query('select public.tc_profile()'), /permission denied/);
  await assert.rejects(db.query('select * from time_candy_private.letters'), /permission denied/);
  await as(0); await assert.rejects(db.query('select * from time_candy_private.pin_credentials'),/permission denied/);
  assert.equal((await call('select public.tc_profile() v')).has_pin,false);
  assert.equal((await call("select public.tc_setup('sample-A','123456') v")).ok,true);
  await assert.rejects(save(answers,true,0),/WRITING_CLOSED/);
  await db.exec("reset role; update time_candy_private.event_settings set intake_enabled=true, write_starts_at=now()-interval '1 day', write_ends_at=now()+interval '1 day', opens_at=now()+interval '2 days';");
  await as(0); assert.equal((await save(answers,true,0)).revision,1);
  assert.equal((await call('select public.tc_my_letter() v')).answers[0],'sample one');
  await assert.rejects(db.query('select public.tc_admin_list()'),/ADMIN_REQUIRED/);
  await db.query('select public.tc_lock()'); await assert.rejects(db.query('select public.tc_my_letter()'),/PIN_REQUIRED/);
  for(let i=0;i<5;i++) assert.equal((await call("select public.tc_unlock('000000') v")).ok,false);
  assert.equal((await call("select public.tc_unlock('123456') v")).code,'LOCKED');
  await as(0,false); await assert.rejects(db.query("select public.tc_reset_pin('654321')"),/FRESH_EMAIL_REQUIRED/);
  await as(0); assert.equal((await call("select public.tc_reset_pin('654321') v")).ok,true);
  await as(1); await call("select public.tc_setup('sample-B','123456') v");
  assert.equal(await call('select public.tc_my_letter() v'),null);
  await save(['private two','','','',''],false,0);
  await assert.rejects(db.query('select public.tc_admin_get($1)',[A]),/ADMIN_REQUIRED/);
  await as(2); await call("select public.tc_setup('sample-admin','123456') v");
  assert.equal((await call('select public.tc_admin_list() v')).length,2);
  const letter=await call('select public.tc_admin_get($1) v',[A]); assert.equal(letter.answers[0],'sample one'); assert.ok(!('email' in letter));
  await assert.rejects(db.query('select public.tc_admin_open()'),/TOO_EARLY/);
  await assert.rejects(db.query('select public.tc_admin_review($1,1,\'approved\',$2::text[])',[B,answers]),/CONSENT_OR_REVIEW_REQUIRED/);
  await call("select public.tc_admin_review($1,1,'approved',$2::text[]) v",[A,answers]);
  await as(0); await save(['new sample','','','',''],true,1);
  await as(2); assert.equal((await call('select public.tc_admin_get($1) v',[A])).review_status,'pending');
  await call('select public.tc_admin_seal() v');
  await as(0); await assert.rejects(save(answers,true,2),/WRITING_CLOSED/);
  assert.equal((await call('select public.tc_my_letter() v')).answers[0],'new sample');
  await as(2); assert.equal((await save(['admin sample','','','',''],false,0)).revision,1);
  await assert.rejects(save(answers,false,0),/REVISION_CONFLICT/);
  await assert.rejects(db.query('select public.tc_admin_broadcast($1)',[A]),/NOT_OPEN/);
  await db.exec("reset role; update time_candy_private.event_settings set write_starts_at=now()-interval '3 days',write_ends_at=now()-interval '2 days',opens_at=now()-interval '1 day';");
  await as(2); await call('select public.tc_admin_open() v');
  await assert.rejects(db.query('select public.tc_admin_broadcast($1)',[A]),/NOT_APPROVED/);
  await call("select public.tc_admin_review($1,2,'approved',$2::text[]) v",[A,['[masked]','','','','']]);
  assert.equal((await call('select public.tc_admin_broadcast($1) v',[A])).answers[0],'[masked]');
  await assert.rejects(db.query('select public.tc_admin_broadcast($1)',[B]),/NOT_APPROVED/);
  assert.equal((await call('select public.tc_admin_get($1) v',[A])).answers[0],'new sample');
 }finally{await db.close()}
});
