-- my-pms 프로젝트 기록 테이블
create table public.projects (
  id text primary key,
  name text not null,
  category text not null,
  summary text not null default '',
  goal text not null default '',
  tech_stack jsonb not null default '[]',
  paths jsonb not null default '[]',
  links jsonb not null default '[]',
  started_at date not null,
  last_activity_at date not null,
  status text not null
    check (status in ('진행중', '검증중', '보류', '중단', '완료', '확장중')),
  status_reason text not null default '',
  progress integer not null check (progress between 0 and 100),
  milestones jsonb not null default '[]',
  stopped_at text not null default '',
  stop_reason text not null default '',
  images jsonb not null default '[]',
  notes text not null default '',
  commits integer,
  sessions integer not null default 0,
  updated_at date not null
);

-- 공개 키(publishable key)로는 읽지도 쓰지도 못하게 막고,
-- 서버에서만 쓰는 secret key(service_role)에만 권한을 줍니다.
alter table public.projects enable row level security;
revoke all on public.projects from anon, authenticated;
grant select, insert, update, delete on public.projects to service_role;
