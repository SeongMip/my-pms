"use client"

import { useEffect } from "react"

// 배포된 사이트에서만 서비스 워커를 등록한다. 개발 중에는 캐시가 수정을 가리지 않게 끈다.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("서비스 워커 등록 실패", error))
  }, [])

  return null
}
