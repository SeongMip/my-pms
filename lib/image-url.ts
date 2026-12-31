/**
 * DB에는 "/projects/interior/walk.jpg"처럼 적어 두고, 화면에서는 Supabase Storage 주소로 바꿉니다.
 * 이미지는 공개 GitHub 저장소에 올리지 않기 때문입니다 (npm run upload:images 로 올림).
 * http로 시작하는 주소는 그대로 씁니다.
 */
const BUCKET = "project-images"
const PREFIX = "/projects/"

export function imageUrl(src: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base || !src.startsWith(PREFIX)) return src
  return `${base.replace(/\/+$/, "")}/storage/v1/object/public/${BUCKET}/${src.slice(PREFIX.length)}`
}
