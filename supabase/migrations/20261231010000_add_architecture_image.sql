-- 아키텍처 구성도 이미지 경로 (예: /projects/my-pms/architecture.svg)
-- 이미지는 Storage project-images 버킷에 있고, 화면은 lib/image-url.ts로 주소를 바꿉니다.
alter table public.projects
  add column if not exists architecture_image text not null default '';
