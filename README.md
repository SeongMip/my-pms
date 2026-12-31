# 내 프로젝트 관리 홈 (my-pms)

진행한 개인 프로젝트를 분야별로 모아 보여 주는 **읽기 전용 포트폴리오** 사이트입니다.
주제마다 따로 링크가 있어서, 지원하는 분야에 맞는 페이지 하나만 보낼 수 있습니다.

| 주제                  | 주소                 |
| --------------------- | -------------------- |
| 전체                  | `/`                  |
| 디지털 헬스케어·재활  | `/t/healthcare`      |
| 임베디드·하드웨어     | `/t/embedded`        |
| 웹 서비스 개발        | `/t/web`             |

주제와 거기에 넣을 프로젝트는 [`lib/topics.ts`](lib/topics.ts)에서 정합니다.

## 주요 기능

- **현황 요약**: 진행중, 검증중, 보류, 중단, 완료 상태별 개수를 보여 줍니다.
- **세 가지 보기**: 카드, 타임라인, 표로 바꿔 볼 수 있습니다.
- **상태별 보기**: 페이지마다 상태별 개수를 보여 주고, 완료 → 검증중 → 진행중 → 보류 → 중단 순서로 정렬합니다. 페이지는 미리 만들어 두고 5분마다 DB 내용으로 갱신합니다.
- **서비스 소개 양식**: 서비스 이름과 개발 기간, 개요(1~3문장), 주요 고객, 주요 기능, 아키텍처(프론트엔드·백엔드·DB·모바일)를 같은 틀로 보여 줍니다.
- **상세 화면**: 서비스 소개 아래에 진행률, 다음 할 일, 진행 메모, 주요 기록, 이미지, 멈춘 지점과 이유를 봅니다.
- **주제별 페이지**: 그 주제 프로젝트를 먼저 보여 주고, 주제 밖 프로젝트는 접힌 영역에서 분류별로 볼 수 있습니다.
- **아키텍처 구성도**: 사용자 → 화면 → 서버 → 데이터 흐름을 그림으로 보여 줍니다. 계획 단계는 점선입니다.
- **HTML 내보내기**: 서버 없이 열 수 있는 보기 전용 파일 하나로 만듭니다.
- **다크 모드**: 시스템 설정을 따르고, `D` 키로 바꿀 수 있습니다.

## 기술 스택

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui (Base UI) · Supabase (PostgreSQL)

## 시작하기

Node.js 24 이상과 Supabase 프로젝트가 필요합니다.

1. 저장소를 받고 패키지를 설치합니다.

   ```bash
   git clone https://github.com/SeongMip/my-pms.git
   cd my-pms
   npm install
   ```

2. Supabase의 SQL Editor에서
   [테이블을 만드는 SQL](supabase/migrations/20261229000000_create_projects.sql)과
   [서비스 소개 칸을 더하는 SQL](supabase/migrations/20261231000000_add_service_profile.sql)을 차례로 실행합니다.

3. `.env.example`을 `.env.local`로 복사하고 두 값을 채웁니다.

   | 이름                       | 값                                      |
   | -------------------------- | --------------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL` | 프로젝트 URL                            |
   | `SUPABASE_SECRET_KEY`      | secret key (`sb_secret_...`), 서버 전용 |

4. 연결을 확인하고 실행합니다.

   ```bash
   npm run check:supabase
   npm run dev
   ```

   <http://localhost:3000>을 엽니다. 화면에서는 고칠 수 없고, 기록은 Supabase에서 직접 고칩니다.

## 명령어

| 명령어                    | 하는 일                                                |
| ------------------------- | ------------------------------------------------------ |
| `npm run dev`             | 개발 서버 실행                                         |
| `npm run build`           | 배포용 빌드                                            |
| `npm run typecheck`       | 타입 검사                                              |
| `npm run lint`            | 코드 검사                                              |
| `npm run check:supabase`  | Supabase 연결 확인                                     |
| `npm run import:projects` | `data/projects.json`의 기록을 빈 테이블로 한 번 옮기기 |
| `npm run export:html`     | `내 프로젝트.html` 만들기                              |
| `npm run upload:images`   | `public/projects/` 이미지를 Supabase Storage로 올리기  |
| `npm run diagrams`        | 아키텍처 구성도(SVG)를 만들어 Storage와 DB에 저장하기  |

## 폴더 구조

```text
app/          화면 (홈, 주제별 페이지 /t/[slug], 상세)
components/   대시보드, 서비스 소개, UI 컴포넌트
lib/          Supabase 연결, 데이터 읽기·쓰기, 타입
scripts/      연결 확인, 기록 이전, HTML 내보내기, 이미지·구성도 올리기
supabase/     테이블을 만드는 SQL
```

## 보안

- **읽기 전용입니다.** 화면에 추가·수정 기능과 서버 액션이 없어서, 사이트에서는 누구도 기록을 바꿀 수 없습니다. 기록은 누구나 볼 수 있습니다.
- secret key는 서버에서만 씁니다. 이름 앞에 `NEXT_PUBLIC_`을 붙이거나 커밋하지 마세요.
- `projects` 테이블은 RLS를 켜고 공개 키의 접근을 막아 두었습니다.
- 개인 기록과 이미지(`data/`, `public/projects/`), `.env.local`은 저장소에 포함되지 않습니다.
- 이미지는 Supabase Storage의 `project-images` 버킷(읽기만 공개)에 올리고, 화면은 그 주소로 보여 줍니다. DB에는 `/projects/...` 경로로 적습니다.
