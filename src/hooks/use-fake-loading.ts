import { useEffect, useState } from "react"

const seen = new Set<string>()

/**
 * Demo-only loading state: shows skeletons for a short beat on the first visit
 * to a surface per browser session, then never again (no skeleton flashes).
 */
export function useFakeLoading(key: string, ms = 650): boolean {
  const [loading, setLoading] = useState(() => !seen.has(key))

  useEffect(() => {
    if (seen.has(key)) return
    const t = window.setTimeout(() => {
      seen.add(key)
      setLoading(false)
    }, ms)
    return () => window.clearTimeout(t)
  }, [key, ms])

  return loading
}
