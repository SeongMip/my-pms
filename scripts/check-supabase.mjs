// Supabase 연결 확인: npm run check:supabase
// 키 값은 출력하지 않고, 데이터를 바꾸지 않습니다.
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY

function fail(message) {
  console.error(`연결 안 됨: ${message}`)
  process.exitCode = 1
}

async function check() {
  if (!url) return fail(".env.local에 NEXT_PUBLIC_SUPABASE_URL이 없습니다.")
  if (!key) return fail(".env.local에 SUPABASE_SECRET_KEY가 없습니다.")

  let supabase
  try {
    supabase = createClient(url, key, { auth: { persistSession: false } })
  } catch {
    return fail("NEXT_PUBLIC_SUPABASE_URL 형식이 올바르지 않습니다.")
  }

  const { data, error, status } = await supabase.from("projects").select("id")
  if (!error) {
    console.log(`연결됨: projects 테이블에 기록 ${data.length}개가 있습니다.`)
  } else if (error.code === "PGRST205") {
    fail("projects 테이블이 없습니다. supabase/migrations의 SQL을 실행하세요.")
  } else if (error.code === "42501") {
    fail("이 키에는 권한이 없습니다. secret key가 맞는지 확인하세요.")
  } else if (status === 401) {
    fail("키가 올바르지 않습니다 (401).")
  } else {
    fail(`${error.message} (상태 ${status}, 코드 ${error.code || "없음"})`)
  }
}

await check()
