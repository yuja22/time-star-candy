-- 타임 별사탕: 1단계 비공개 데이터베이스 준비
-- 새 프로젝트의 SQL Editor에서 한 번 실행. 이 단계에서는 API 접근을 열지 않습니다.
-- 별도 권한 함수/이메일 로그인/서버 검증 테스트 후에만 실제 참여를 시작하세요.
begin;

create schema time_candy_private;
revoke all on schema time_candy_private from public, anon, authenticated;

create table time_candy_private.event_settings (
  id smallint primary key check (id = 1),
  write_starts_at timestamptz not null,
  write_ends_at timestamptz not null,
  opens_at timestamptz not null,
  intake_enabled boolean not null default false,
  sealed_at timestamptz,
  opened_at timestamptz,
  check (write_starts_at < write_ends_at and write_ends_at <= opens_at),
  check (opened_at is null or opened_at >= opens_at)
);
-- 일정은 아직 제안 상태. 실제 오픈 전 관리자 확인 및 활성화 필요.
insert into time_candy_private.event_settings(id,write_starts_at,write_ends_at,opens_at)
values (1,'2027-01-01 00:00:00+09','2027-01-08 00:00:00+09','2027-12-31 00:00:00+09');

create table time_candy_private.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 40),
  created_at timestamptz not null default now()
);
-- 관리자 계정은 로그인 후 SQL Editor에서 검증된 UID를 별도로 등록.
create table time_candy_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
-- PIN 원문이 아닌 서버에서 검증할 해시 저장. 로그인 없이 읽을 수 없음.
create table time_candy_private.pin_credentials (
  user_id uuid primary key references time_candy_private.profiles(user_id) on delete cascade,
  pin_hash text not null check (char_length(pin_hash) >= 50),
  failed_attempts integer not null default 0 check (failed_attempts >= 0),
  locked_until timestamptz,
  changed_at timestamptz not null default now()
);
-- 이메일 인증 세션과 연결되는 단기 열람 허가 슬롯.
create table time_candy_private.unlock_sessions (
  user_id uuid not null references time_candy_private.profiles(user_id) on delete cascade,
  session_id uuid not null,
  expires_at timestamptz not null,
  primary key(user_id, session_id)
);
create table time_candy_private.letters (
  owner_id uuid primary key references time_candy_private.profiles(user_id) on delete cascade,
  answers text[] not null,
  ribbon smallint not null default 0 check (ribbon between 0 and 3),
  broadcast_consent boolean not null default false,
  revision integer not null default 1 check (revision >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (array_ndims(answers)=1 and array_lower(answers,1)=1 and cardinality(answers)=5 and array_position(answers,null) is null),
  check (char_length(answers[1]) <= 2000 and char_length(answers[2]) <= 2000
    and char_length(answers[3]) <= 2000 and char_length(answers[4]) <= 2000 and char_length(answers[5]) <= 2000)
);
-- 원문 수정 없이 별도의 방송용 검수 기록에 표시할 내용만 저장.
create table time_candy_private.reviews (
  owner_id uuid primary key references time_candy_private.letters(owner_id) on delete cascade,
  reviewed_revision integer not null check (reviewed_revision>=1),
  review_status text not null check (review_status in ('approved','excluded')),
  broadcast_answers text[],
  reviewed_by uuid not null references auth.users(id),
  reviewed_at timestamptz not null default now(),
  check (review_status <> 'approved' or (broadcast_answers is not null and cardinality(broadcast_answers)=5
    and array_ndims(broadcast_answers)=1 and array_position(broadcast_answers,null) is null))
);
alter table time_candy_private.event_settings enable row level security;
alter table time_candy_private.profiles enable row level security;
alter table time_candy_private.admins enable row level security;
alter table time_candy_private.pin_credentials enable row level security;
alter table time_candy_private.unlock_sessions enable row level security;
alter table time_candy_private.letters enable row level security;
alter table time_candy_private.reviews enable row level security;
-- 기본적으로 모든 읽기/쓰기 거부. 브라우저에서 테이블을 직접 읽지 않도록 유지.
revoke all on all tables in schema time_candy_private from public, anon, authenticated;
revoke all on all sequences in schema time_candy_private from public, anon, authenticated;
revoke all on all functions in schema time_candy_private from public, anon, authenticated;
alter default privileges in schema time_candy_private revoke all on tables from public, anon, authenticated;
alter default privileges in schema time_candy_private revoke all on sequences from public, anon, authenticated;
-- 이 단계에서는 사용자 호출 가능한 RPC나 공개 RLS 정책을 추가하지 않음.

commit;

-- 결과 7개 행 모두 rls_enabled = true 이어야 합니다.
select c.relname as table_name, c.relrowsecurity as rls_enabled,
       has_schema_privilege('anon',n.oid,'USAGE') as anon_schema_access,
       has_schema_privilege('authenticated',n.oid,'USAGE') as authenticated_schema_access
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname='time_candy_private' and c.relkind='r'
order by c.relname;
