// public/projects/ 의 화면 이미지를 Supabase Storage로 올립니다: npm run upload:images
// 이미지는 GitHub(공개 저장소)에 올리지 않고, 배포 사이트는 Storage 주소로 보여 줍니다.
// 같은 이름의 파일은 덮어씁니다. 키 값은 출력하지 않습니다.
import { promises as fs } from "node:fs"
import path from "node:path"

import { createClient } from "@supabase/supabase-js"

export const BUCKET = "project-images"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) {
  console.error(".env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY가 필요합니다.")
  process.exit(1)
}

const root = path.resolve(import.meta.dirname, "../public/projects")
const supabase = createClient(url, key, { auth: { persistSession: false } })

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" }

async function walk(dir) {
  const out = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else if (TYPES[path.extname(entry.name).toLowerCase()]) out.push(full)
  }
  return out
}

const { data: buckets, error: listError } = await supabase.storage.listBuckets()
if (listError) throw new Error(`버킷 목록을 읽지 못했습니다: ${listError.message}`)
if (!buckets.some((b) => b.name === BUCKET)) {
  // 사이트가 이미지를 바로 보여 줄 수 있게 읽기만 공개합니다. 올리기·지우기는 secret key만 됩니다.
  const { error } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    allowedMimeTypes: Object.values(TYPES),
    fileSizeLimit: "5MB",
  })
  if (error) throw new Error(`버킷을 만들지 못했습니다: ${error.message}`)
  console.log(`버킷 ${BUCKET}을 만들었습니다.`)
} else {
  // 사용 방법 영상(mp4)도 받도록 허용 형식을 맞춥니다.
  const { error } = await supabase.storage.updateBucket(BUCKET, {
    public: true,
    allowedMimeTypes: Object.values(TYPES),
    fileSizeLimit: "5MB",
  })
  if (error) throw new Error(`버킷 설정을 바꾸지 못했습니다: ${error.message}`)
}

const files = await walk(root)
for (const file of files) {
  const name = path.relative(root, file).split(path.sep).join("/")
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(name, await fs.readFile(file), {
      contentType: TYPES[path.extname(file).toLowerCase()],
      cacheControl: "86400",
      upsert: true,
    })
  if (error) throw new Error(`${name} 올리기 실패: ${error.message}`)
  console.log(`올림: ${name}`)
}
console.log(`${files.length}개를 올렸습니다.`)
