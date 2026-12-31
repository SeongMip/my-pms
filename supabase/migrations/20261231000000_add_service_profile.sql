-- 서비스 소개 양식: 개요, 주요 고객, 주요 기능, 아키텍처
-- 기존 summary 칸은 '진행 메모'로 그대로 씁니다.
alter table public.projects
  add column if not exists overview text not null default '',
  add column if not exists customers jsonb not null default '[]',
  add column if not exists features jsonb not null default '[]',
  add column if not exists architecture jsonb not null
    default '{"frontend": "", "backend": "", "db": "", "mobile": ""}',
  add column if not exists architecture_note text not null default '';
