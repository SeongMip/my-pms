import "server-only"

import { createClient } from "@supabase/supabase-js"

/**
 * 서버(서버 컴포넌트, 서버 액션)에서만 쓰는 Supabase 클라이언트.
 * DB 전체 권한이 있는 secret key를 쓰므로 브라우저 코드로 옮기지 마세요.
 */
export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY

  if (!url || !key) {
    throw new Error(
      "Supabase 환경 변수가 없습니다. .env.example을 .env.local로 복사해 값을 채워 주세요."
    )
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
