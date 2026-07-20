import { useEffect, useMemo, useRef, useState } from "react"

import { deriveInsights, meetingContentHash } from "@/lib/fake-ai"
import type { Meeting, MeetingInsights } from "@/types"

/**
 * Insights with a fake "thinking" beat: whenever the transcript content
 * changes after mount, `generating` flips on for a moment so the panel can
 * shimmer like a model re-running — the derivation itself is synchronous.
 */
export function useInsights(meeting: Meeting): { insights: MeetingInsights; generating: boolean } {
  const contentHash = meetingContentHash(meeting)
  const insights = useMemo(() => deriveInsights(meeting), [meeting])

  const [generating, setGenerating] = useState(false)
  const lastHashRef = useRef(contentHash)

  useEffect(() => {
    if (lastHashRef.current === contentHash) return
    lastHashRef.current = contentHash
    setGenerating(true)
    const t = window.setTimeout(() => setGenerating(false), 950)
    return () => window.clearTimeout(t)
  }, [contentHash])

  return { insights, generating }
}
