import type {
  ID,
  InsightItem,
  InsightSeverity,
  Meeting,
  MeetingInsights,
  RiskInsight,
} from "@/types"
import { formatDuration } from "@/lib/dates"

/**
 * The "AI" behind the insights panel. Entirely deterministic: it scans
 * transcript sentences for decision / risk / action language, so editing a
 * segment (e.g. adding "we decided to…") visibly changes the output — which is
 * exactly what the demo needs, with no model or network anywhere.
 */

const DECISION_RE =
  /\b(decided?|decision|agreed?|approv(?:e|ed|al)|finali[sz](?:e|ed)|signed? off|green-?light(?:ed)?|go(?:ing)? with|locked? in|settled on|commit(?:ted)? to)\b/i

const RISK_RE =
  /\b(risk|concern(?:ed|ing)?|worr(?:y|ied|ying)|block(?:er|ed|ing)|delay(?:ed|ing)?|slip(?:ping|ped)?|dependen(?:cy|cies|t)|unknowns?|uncertain(?:ty)?|fragile|churn|over ?capacity|burn(?:out| rate)?|single point of failure|regression|debt)\b/i

const ACTION_RE =
  /\b(i['’]ll|we['’]ll|will (?:send|draft|set up|share|review|follow|schedule|prepare|write|own|update|reach|put|pull|run|book)|needs? to|has to|let['’]s (?:schedule|book|get|put)|follow(?:ing)? up|take the action|action item|owns? the|by (?:monday|tuesday|wednesday|thursday|friday|tomorrow|next week|end of (?:week|month|quarter)))\b/i

const HIGH_SEV_RE =
  /\b(critical|major|serious|blocker|blocked|single point of failure|burnout|churn|breach|outage)\b/i
const LOW_SEV_RE = /\b(minor|small|slight|manageable|low[- ]risk)\b/i

const STOPWORDS = new Set(
  (
    "the a an and or but so if then than that this those these there here was were are is be been being have has had do does did will would could should can may might must not no yes it its we our you your they their i me my he she his her them us about into over under out up down off on for with without within across after before again just also very really quite still even more most less least much many few lot lots kind sort thing things stuff going go gone get gets got make makes made take takes took come comes came know knows knew think thinks thought say says said want wants wanted need needs needed let lets look looks looked see sees saw way ways time times week weeks day days okay ok yeah right well actually basically maybe probably around like team meeting talk talked point points bit"
  ).split(/\s+/),
)

function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0)
}

function cleanSentence(raw: string): string {
  let s = raw.trim()
  s = s.replace(/^(so|and|but|okay|ok|right|yeah|well|also|then|honestly|look|listen)[,:]?\s+/i, "")
  s = s.charAt(0).toUpperCase() + s.slice(1)
  if (s.length > 170) {
    s = s.slice(0, 168)
    const cut = s.lastIndexOf(" ")
    s = `${s.slice(0, cut > 100 ? cut : 168)}…`
  }
  if (!/[.!?…]$/.test(s)) s += "."
  return s
}

function firstMatch(text: string, re: RegExp): string | null {
  for (const s of sentences(text)) {
    if (re.test(s)) return s
  }
  return null
}

function severityOf(text: string): InsightSeverity {
  if (HIGH_SEV_RE.test(text)) return "high"
  if (LOW_SEV_RE.test(text)) return "low"
  return "medium"
}

function topTopics(texts: string[], count: number): string[] {
  const freq = new Map<string, number>()
  for (const text of texts) {
    for (const raw of text.toLowerCase().split(/[^a-z0-9']+/)) {
      const w = raw.replace(/'s$/, "")
      if (w.length < 4 || STOPWORDS.has(w) || /^\d+$/.test(w)) continue
      freq.set(w, (freq.get(w) ?? 0) + 1)
    }
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, count)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1))
}

/** Hash of everything the "model" reads — used to trigger regeneration. */
export function meetingContentHash(meeting: Meeting): string {
  return meeting.sections
    .map((sec) => `${sec.title}${sec.segments.map((s) => s.text).join("")}`)
    .join("")
}

const EMPTY_INSIGHTS: Omit<MeetingInsights, "summary"> = {
  decisions: [],
  risks: [],
  actions: [],
  nextSteps: [],
  topics: [],
  riskScore: 0,
  wordsBySpeaker: {},
  totalWords: 0,
}

export function deriveInsights(meeting: Meeting): MeetingInsights {
  if (meeting.status === "scheduled" || meeting.sections.length === 0) {
    return {
      ...EMPTY_INSIGHTS,
      summary:
        "This meeting hasn't been recorded yet. Once a transcript is available, the studio will generate a summary, decisions, risks and action items automatically.",
    }
  }

  const decisions: InsightItem[] = []
  const risks: RiskInsight[] = []
  const actions: InsightItem[] = []
  const wordsBySpeaker: Record<ID, number> = {}
  const allTexts: string[] = []
  let totalWords = 0

  for (const section of meeting.sections) {
    for (const seg of section.segments) {
      const words = seg.text.split(/\s+/).filter(Boolean).length
      totalWords += words
      wordsBySpeaker[seg.speakerId] = (wordsBySpeaker[seg.speakerId] ?? 0) + words
      allTexts.push(seg.text)

      const base = {
        speakerId: seg.speakerId,
        atSec: seg.atSec,
        segmentId: seg.id,
        sectionId: section.id,
      }
      const decision = firstMatch(seg.text, DECISION_RE)
      if (decision) decisions.push({ ...base, id: `${seg.id}:d`, text: cleanSentence(decision) })

      const risk = firstMatch(seg.text, RISK_RE)
      if (risk) {
        risks.push({ ...base, id: `${seg.id}:r`, text: cleanSentence(risk), severity: severityOf(risk) })
      }

      const action = firstMatch(seg.text, ACTION_RE)
      // A sentence already captured as a decision shouldn't double as an action.
      if (action && action !== decision) {
        actions.push({ ...base, id: `${seg.id}:a`, text: cleanSentence(action) })
      }
    }
  }

  const topics = topTopics(allTexts, 4)

  const riskScore = Math.min(
    96,
    risks.reduce((acc, r) => acc + (r.severity === "high" ? 26 : r.severity === "medium" ? 14 : 7), risks.length > 0 ? 6 : 4),
  )

  const nextSteps: string[] = actions.slice(0, 3).map((a) => a.text.replace(/…?\.?$/, ""))
  if (decisions.length > 0) nextSteps.push("Circulate the recap so decisions are visible to the wider team")
  if (risks.some((r) => r.severity === "high")) {
    nextSteps.push("Review the highest-severity risk before the next check-in")
  }
  if (nextSteps.length === 0) nextSteps.push("Share notes with attendees and confirm follow-ups")

  const parts: string[] = []
  parts.push(
    `${meeting.title} ran for ${formatDuration(meeting.durationMin)} with ${meeting.attendeeIds.length} participants.`,
  )
  if (topics.length > 0) {
    parts.push(`The conversation centred on ${topics.slice(0, 3).join(", ").toLowerCase()}.`)
  }
  parts.push(
    `The group reached ${decisions.length} ${decisions.length === 1 ? "decision" : "decisions"}, flagged ${risks.length} ${risks.length === 1 ? "risk" : "risks"}, and captured ${actions.length} action ${actions.length === 1 ? "item" : "items"}.`,
  )
  parts.push(
    riskScore >= 55
      ? "Overall risk reads elevated — the flagged items deserve attention before the next session."
      : riskScore >= 30
        ? "Delivery confidence is moderate, with a few risks worth tracking."
        : "Overall confidence is steady, with no major blockers surfaced.",
  )

  return {
    summary: parts.join(" "),
    decisions,
    risks,
    actions,
    nextSteps: nextSteps.slice(0, 4),
    topics,
    riskScore,
    wordsBySpeaker,
    totalWords,
  }
}
