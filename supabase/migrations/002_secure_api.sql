-- 타임 별사탕 2단계: 인증된 RPC 및 접근 권한
-- 001_private_storage.sql 성공 이후 새 SQL Editor 쿼리에서 한 번 실행.
-- 참여는 여전히 비활성화 상태. 실제 이메일 인증과 운영 환경 테스트 후 별도 활성화.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- 서버 JWT 및 실제 인증 세션 검증. 이 함수는 클라이언트에 노출되지 않습니다.
create function time_candy_private.require_user() returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); sid uuid := nullif(auth.jwt()->>'session_id','')::uuid;
begin
  if u is null or sid is null or coalesce(auth.jwt()->>'is_anonymous','false')='true'
     or not exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null)
     or not exists(select 1 from auth.sessions s where s.id=sid and s.user_id=u) then
    raise exception 'AUTH_REQUIRED' using errcode='42501';
  end if;
  return u;
end; $$;

create function time_candy_private.require_recent_email() returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := time_candy_private.require_user();
begin
  -- 토큰 갱신(iat)이 아니라 이메일 OTP/매직 링크 인증 시각(AMR)을 확인.
  if not exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) m
    where m->>'method'='otp'
      and (m->>'timestamp') ~ '^[0-9]{1,12}$'
      and to_timestamp((m->>'timestamp')::double precision) between now()-interval '10 minutes' and now()+interval '30 seconds'
  ) then raise exception 'FRESH_EMAIL_REQUIRED' using errcode='42501'; end if;
  return u;
end; $$;

create function time_candy_private.is_admin(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from time_candy_private.admins a where a.user_id=u)
$$;
create function time_candy_private.is_unlocked(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from time_candy_private.unlock_sessions s
    where s.user_id=u and s.session_id=nullif(auth.jwt()->>'session_id','')::uuid and s.expires_at>now())
$$;
create function time_candy_private.require_unlocked() returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_user();
begin
  if not time_candy_private.is_unlocked(u) then raise exception 'PIN_REQUIRED' using errcode='42501'; end if;
  return u;
end; $$;
create function time_candy_private.require_admin() returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_unlocked();
begin
  if not time_candy_private.is_admin(u) then raise exception 'ADMIN_REQUIRED' using errcode='42501'; end if;
  return u;
end; $$;
create function time_candy_private.grant_unlock(u uuid) returns void
language sql security definer set search_path = '' as $$
  insert into time_candy_private.unlock_sessions(user_id,session_id,expires_at)
  values(u,(auth.jwt()->>'session_id')::uuid,now()+interval '30 minutes')
  on conflict(user_id,session_id) do update set expires_at=excluded.expires_at
$$;
create function time_candy_private.valid_answers(a text[]) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(array_ndims(a)=1 and array_lower(a,1)=1 and cardinality(a)=5
   and array_position(a,null) is null and not exists(select 1 from unnest(a) x where char_length(x)>2000),false)
$$;
revoke all on all functions in schema time_candy_private from public,anon,authenticated;

-- 공개 가능한 일정과 서비스 상태만, 원문/닉네임/이메일/관리자 ID 반환 금지.
create function public.tc_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('write_starts_at',s.write_starts_at,'write_ends_at',s.write_ends_at,
    'opens_at',s.opens_at,'intake_enabled',s.intake_enabled,'sealed',s.sealed_at is not null or now()>=s.write_ends_at,
    'can_write',s.intake_enabled and s.sealed_at is null and now()>=s.write_starts_at and now()<s.write_ends_at,
    'opened',s.opened_at is not null)
  from time_candy_private.event_settings s where s.id=1
$$;

create function public.tc_profile() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_user(); n text;
begin
 select nickname into n from time_candy_private.profiles where user_id=u;
 return jsonb_build_object('nickname',n,'has_pin',exists(select 1 from time_candy_private.pin_credentials where user_id=u),
   'unlocked',time_candy_private.is_unlocked(u),'is_admin',time_candy_private.is_admin(u));
end; $$;

create function public.tc_setup(p_nickname text,p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_recent_email();
begin
  if p_nickname is null or char_length(btrim(p_nickname)) not between 1 and 40 then raise exception 'INVALID_NICKNAME'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{6}$' then raise exception 'INVALID_PIN'; end if;
  insert into time_candy_private.profiles(user_id,nickname) values(u,btrim(p_nickname));
  insert into time_candy_private.pin_credentials(user_id,pin_hash)
    values(u,extensions.crypt(p_pin,extensions.gen_salt('bf',10)));
  perform time_candy_private.grant_unlock(u);
  return jsonb_build_object('ok',true);
end; $$;

create function public.tc_unlock(p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_user(); c time_candy_private.pin_credentials%rowtype; n integer;
begin
  select * into c from time_candy_private.pin_credentials where user_id=u for update;
  if not found then return jsonb_build_object('ok',false,'code','SETUP_REQUIRED'); end if;
  if c.locked_until>now() then return jsonb_build_object('ok',false,'code','LOCKED','until',c.locked_until); end if;
  if p_pin is null or p_pin !~ '^[0-9]{6}$' then return jsonb_build_object('ok',false,'code','INVALID_PIN'); end if;
  if extensions.crypt(p_pin,c.pin_hash)=c.pin_hash then
    update time_candy_private.pin_credentials set failed_attempts=0,locked_until=null where user_id=u;
    perform time_candy_private.grant_unlock(u);
    return jsonb_build_object('ok',true);
  end if;
  n:=case when c.locked_until is not null then 1 else c.failed_attempts+1 end;
  update time_candy_private.pin_credentials set failed_attempts=n,
    locked_until=case when n>=5 then now()+interval '15 minutes' else null end where user_id=u;
  -- 예외를 발생시키지 않아 실패 횟수가 트랜잭션에서 롤백되지 않도록 함.
  return jsonb_build_object('ok',false,'code',case when n>=5 then 'LOCKED' else 'WRONG_PIN' end,'remaining',greatest(0,5-n));
end; $$;

create function public.tc_reset_pin(p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_recent_email();
begin
 if p_pin is null or p_pin !~ '^[0-9]{6}$' then raise exception 'INVALID_PIN'; end if;
 update time_candy_private.pin_credentials set pin_hash=extensions.crypt(p_pin,extensions.gen_salt('bf',10)),
   failed_attempts=0,locked_until=null,changed_at=now() where user_id=u;
 if not found then raise exception 'SETUP_REQUIRED'; end if;
 delete from time_candy_private.unlock_sessions where user_id=u;
 perform time_candy_private.grant_unlock(u);
 return jsonb_build_object('ok',true);
end; $$;

create function public.tc_lock() returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_user();
begin
 delete from time_candy_private.unlock_sessions where user_id=u and session_id=(auth.jwt()->>'session_id')::uuid;
end; $$;

create function public.tc_my_letter() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_unlocked(); result jsonb;
begin
 select jsonb_build_object('answers',l.answers,'ribbon',l.ribbon,'broadcast_consent',l.broadcast_consent,
   'revision',l.revision,'updated_at',l.updated_at)
 into result from time_candy_private.letters l where l.owner_id=u;
 return result;
end; $$;

create function public.tc_save_letter(p_answers text[],p_ribbon integer,p_consent boolean,p_expected_revision integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_unlocked(); s time_candy_private.event_settings%rowtype; r integer;
begin
 select * into s from time_candy_private.event_settings where id=1 for share;
 if not s.intake_enabled or (not time_candy_private.is_admin(u) and
   (s.sealed_at is not null or now()<s.write_starts_at or now()>=s.write_ends_at)) then
   raise exception 'WRITING_CLOSED' using errcode='42501';
 end if;
 if not time_candy_private.valid_answers(p_answers) or not exists(select 1 from unnest(p_answers) x where btrim(x)<>'')
   or p_ribbon is null or p_ribbon not between 0 and 3 or p_consent is null or p_expected_revision is null or p_expected_revision<0 then
   raise exception 'INVALID_LETTER';
 end if;
 -- 사용자에게 owner_id를 전달받지 않음. 버전 충돌 방지.
 if p_expected_revision=0 then
  insert into time_candy_private.letters(owner_id,answers,ribbon,broadcast_consent)
    values(u,p_answers,p_ribbon,p_consent) on conflict(owner_id) do nothing returning revision into r;
 else
  update time_candy_private.letters set answers=p_answers,ribbon=p_ribbon,broadcast_consent=p_consent,
    revision=revision+1,updated_at=now() where owner_id=u and revision=p_expected_revision returning revision into r;
 end if;
 if r is null then raise exception 'REVISION_CONFLICT'; end if;
 return jsonb_build_object('ok',true,'revision',r);
end; $$;

create function public.tc_admin_list(p_offset integer default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin(); result jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into result from (
  select l.owner_id,p.nickname,l.revision,l.updated_at,l.broadcast_consent,
    case when not l.broadcast_consent then 'private'
         when r.reviewed_revision=l.revision then r.review_status else 'pending' end as review_status
  from time_candy_private.letters l join time_candy_private.profiles p on p.user_id=l.owner_id
  left join time_candy_private.reviews r on r.owner_id=l.owner_id
  order by l.updated_at desc,l.owner_id limit 100 offset greatest(0,coalesce(p_offset,0))
 ) q;
 return result;
end; $$;
create function public.tc_admin_get(p_owner uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin(); result jsonb;
begin
 select jsonb_build_object('nickname',p.nickname,'answers',l.answers,'ribbon',l.ribbon,
   'revision',l.revision,'broadcast_consent',l.broadcast_consent,'updated_at',l.updated_at,
   'review_status',case when not l.broadcast_consent then 'private'
      when r.reviewed_revision=l.revision then r.review_status else 'pending' end,
   'broadcast_answers',case when r.reviewed_revision=l.revision then r.broadcast_answers else null end)
 into result from time_candy_private.letters l join time_candy_private.profiles p on p.user_id=l.owner_id
 left join time_candy_private.reviews r on r.owner_id=l.owner_id where l.owner_id=p_owner;
 return result;
end; $$;

create function public.tc_admin_review(p_owner uuid,p_revision integer,p_status text,p_answers text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin(); l time_candy_private.letters%rowtype;
begin
 select * into l from time_candy_private.letters where owner_id=p_owner for update;
 if not found or l.revision is distinct from p_revision then raise exception 'REVISION_CONFLICT'; end if;
 if p_status is null or p_status not in ('approved','excluded') then raise exception 'INVALID_STATUS'; end if;
 if p_status='approved' and (not l.broadcast_consent or not time_candy_private.valid_answers(p_answers)) then
   raise exception 'CONSENT_OR_REVIEW_REQUIRED' using errcode='42501';
 end if;
 insert into time_candy_private.reviews(owner_id,reviewed_revision,review_status,broadcast_answers,reviewed_by)
 values(p_owner,p_revision,p_status,case when p_status='approved' then p_answers else null end,u)
 on conflict(owner_id) do update set reviewed_revision=excluded.reviewed_revision,review_status=excluded.review_status,
   broadcast_answers=excluded.broadcast_answers,reviewed_by=excluded.reviewed_by,reviewed_at=now();
 return jsonb_build_object('ok',true);
end; $$;
create function public.tc_admin_seal() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin();
begin
 update time_candy_private.event_settings set sealed_at=coalesce(sealed_at,now()) where id=1;
 return jsonb_build_object('ok',true);
end; $$;
create function public.tc_admin_open() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin();
begin
 update time_candy_private.event_settings set opened_at=coalesce(opened_at,now())
 where id=1 and now()>=opens_at;
 if not found then raise exception 'TOO_EARLY' using errcode='42501'; end if;
 return jsonb_build_object('ok',true);
end; $$;
create function public.tc_admin_broadcast(p_owner uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid:=time_candy_private.require_admin(); result jsonb;
begin
 if not exists(select 1 from time_candy_private.event_settings where id=1 and opened_at is not null and now()>=opens_at)
 then raise exception 'NOT_OPEN' using errcode='42501'; end if;
 select jsonb_build_object('nickname',p.nickname,'answers',r.broadcast_answers,'ribbon',l.ribbon)
 into result from time_candy_private.letters l join time_candy_private.profiles p on p.user_id=l.owner_id
 join time_candy_private.reviews r on r.owner_id=l.owner_id
 where l.owner_id=p_owner and l.broadcast_consent and r.review_status='approved' and r.reviewed_revision=l.revision;
 if result is null then raise exception 'NOT_APPROVED' using errcode='42501'; end if;
 return result;
end; $$;

-- 각 공개 RPC에서 정확한 호출 역할만 허용. private helper 및 테이블의 권한은 계속 거부.
revoke all on function public.tc_status() from public,anon,authenticated;
grant execute on function public.tc_status() to anon,authenticated;
revoke all on function public.tc_profile(),public.tc_setup(text,text),public.tc_unlock(text),
 public.tc_reset_pin(text),public.tc_lock(),public.tc_my_letter(),
 public.tc_save_letter(text[],integer,boolean,integer),public.tc_admin_list(integer),public.tc_admin_get(uuid),
 public.tc_admin_review(uuid,integer,text,text[]),public.tc_admin_seal(),public.tc_admin_open(),public.tc_admin_broadcast(uuid)
 from public,anon,authenticated;
grant execute on function public.tc_profile(),public.tc_setup(text,text),public.tc_unlock(text),
 public.tc_reset_pin(text),public.tc_lock(),public.tc_my_letter(),
 public.tc_save_letter(text[],integer,boolean,integer),public.tc_admin_list(integer),public.tc_admin_get(uuid),
 public.tc_admin_review(uuid,integer,text,text[]),public.tc_admin_seal(),public.tc_admin_open(),public.tc_admin_broadcast(uuid)
 to authenticated;

commit;
-- 초기 단계에서는 intake_enabled가 false여야 함.
select public.tc_status() as time_candy_status;
