# 내 프로젝트 관리 홈 (my-pms)

진행 중이거나 끝났거나 멈춘 개인 프로젝트를 한 페이지에서 보고 관리하는 웹앱입니다.
"어디까지 했고, 왜 멈췄고, 다음에 무엇을 하면 되는지"를 바로 찾을 수 있게 만들었습니다.

## 주요 기능

- **현황 요약**: 진행중, 검증중, 보류, 중단, 완료 상태별 개수를 보여 줍니다.
- **세 가지 보기**: 카드, 타임라인, 표로 바꿔 볼 수 있습니다.
- **찾기**: 상태와 분류로 거르고 이름, 기술, 경로로 검색합니다.
- **상세 화면**: 진행률, 요약, 주요 기록, 기술 스택, 이미지, 멈춘 지점과 이유를 봅니다.
- **추가와 수정**: 화면에서 바로 고치고 Supabase에 저장합니다.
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
   [테이블을 만드는 SQL](supabase/migrations/20261229000000_create_projects.sql)을 실행합니다.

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

   <http://localhost:3000>을 엽니다. 처음에는 기록이 없으니 **새 프로젝트**로 추가하세요.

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

## 폴더 구조

```text
app/          화면과 서버 액션 (추가·수정)
components/   대시보드, 입력 창, UI 컴포넌트
lib/          Supabase 연결, 데이터 읽기·쓰기, 타입
scripts/      연결 확인, 기록 이전, HTML 내보내기
supabase/     테이블을 만드는 SQL
```

## 보안

- **로그인 기능이 없습니다.** 접속한 사람은 누구나 기록을 보고 고칠 수 있으니, 인터넷에 배포하려면 로그인을 먼저 붙이세요.
- secret key는 서버에서만 씁니다. 이름 앞에 `NEXT_PUBLIC_`을 붙이거나 커밋하지 마세요.
- `projects` 테이블은 RLS를 켜고 공개 키의 접근을 막아 두었습니다.
- 개인 기록과 이미지(`data/`, `public/projects/`), `.env.local`은 저장소에 포함되지 않습니다.
