import { addDays, isWeekend, subDays } from "date-fns"

import { PEOPLE, SELF_ID, firstName } from "@/data/people"
import { TOPIC_PACKS, type TopicPack } from "@/data/transcripts"
import { isoDay } from "@/lib/dates"
import { hashString, mulberry32, pick, pickN, randInt, type Rng } from "@/lib/rng"
import type {
  AppNotification,
  CalendarEvent,
  Decision,
  Meeting,
  Risk,
  Task,
  TranscriptSection,
  WorkspaceData,
} from "@/types"

/** Shift off weekends so demo meetings land on plausible workdays. */
function toWorkday(d: Date): Date {
  let out = d
  while (isWeekend(out)) out = subDays(out, 1)
  return out
}

function buildSections(pack: TopicPack, attendeeIds: string[], rng: Rng): TranscriptSection[] {
  let clock = randInt(rng, 20, 60)
  const organizerId = attendeeIds[0]!
  return pack.sections.map((section, sIdx) => ({
    id: `${pack.key}-sec-${sIdx}`,
    title: section.title,
    segments: section.lines.map((line, lIdx) => {
      // Organizer opens sections; others rotate through the discussion.
      const speakerId =
        lIdx === 0 && rng() < 0.6 ? organizerId : pick(rng, attendeeIds)
      const person = PEOPLE.find((p) => p.id !== speakerId && attendeeIds.includes(p.id))
      const text = line.replaceAll("{name}", person ? firstName(person) : "Alex")
      const words = text.split(/\s+/).length
      const atSec = clock
      clock += Math.max(7, Math.round(words / 2.6)) + randInt(rng, 2, 9)
      return {
        id: `${pack.key}-seg-${sIdx}-${lIdx}`,
        speakerId,
        atSec,
        text,
        highlighted: rng() < 0.14,
        comments: [],
      }
    }),
  }))
}

const MEETING_SLOTS: { daysAgo: number; time: string; duration: number }[] = [
  { daysAgo: 1, time: "10:00", duration: 60 },
  { daysAgo: 2, time: "14:00", duration: 45 },
  { daysAgo: 4, time: "09:30", duration: 30 },
  { daysAgo: 6, time: "15:30", duration: 45 },
  { daysAgo: 8, time: "11:00", duration: 60 },
  { daysAgo: 12, time: "10:30", duration: 45 },
  { daysAgo: 16, time: "14:30", duration: 60 },
  { daysAgo: 21, time: "09:00", duration: 30 },
  { daysAgo: 27, time: "13:00", duration: 45 },
  { daysAgo: 34, time: "10:00", duration: 75 },
]

export function buildSeedData(): WorkspaceData {
  const now = new Date()
  const meetings: Meeting[] = TOPIC_PACKS.map((pack, i) => {
    const rng = mulberry32(hashString(pack.key))
    const slot = MEETING_SLOTS[i] ?? MEETING_SLOTS[MEETING_SLOTS.length - 1]!
    const date = toWorkday(subDays(now, slot.daysAgo))
    const others = pickN(
      rng,
      PEOPLE.filter((p) => p.id !== SELF_ID).map((p) => p.id),
      randInt(rng, 3, 6),
    )
    const attendeeIds = [SELF_ID, ...others]
    return {
      id: `m-${pack.key}`,
      title: pack.title,
      date: isoDay(date),
      startTime: slot.time,
      durationMin: slot.duration,
      status: "processed",
      attendeeIds,
      tags: pack.tags,
      colorSlot: (i % 8) + 1,
      location: pack.location,
      notes: "",
      sections: buildSections(pack, attendeeIds, rng),
      createdAt: date.toISOString(),
    }
  })

  // Flagship meeting gets richer annotations out of the box.
  const flagship = meetings[0]!
  flagship.notes =
    "Prep for August strategy check-in:\n• Confirm SSO scope with security before committing dates\n• Retention stretch goal — revisit after the summer cohort lands\n• Bring pilot feedback from Northway and Arclight"
  const seg = flagship.sections[1]?.segments[3]
  if (seg) {
    seg.comments.push({
      id: "c-seed-1",
      authorId: "p-priya",
      text: "Can we make sure the exploration backlog is actually visible somewhere? It keeps getting lost.",
      createdAt: subDays(now, 1).toISOString(),
    })
  }
  const riskSeg = flagship.sections[1]?.segments[4]
  if (riskSeg) {
    riskSeg.comments.push({
      id: "c-seed-2",
      authorId: "p-marcus",
      text: "Vendor renewal lands in September — I'll bring options to the infra review.",
      createdAt: subDays(now, 1).toISOString(),
    })
  }

  // Two upcoming meetings (no transcript yet).
  const upcoming: Meeting[] = [
    {
      id: "m-okr-planning",
      title: "Q3 OKR Planning",
      date: isoDay(toWorkday(addDays(now, 3))),
      startTime: "10:00",
      durationMin: 90,
      status: "scheduled",
      attendeeIds: [SELF_ID, "p-ava", "p-marcus", "p-priya", "p-lena"],
      tags: ["leadership"],
      colorSlot: 5,
      location: "Boardroom",
      notes: "",
      sections: [],
      createdAt: now.toISOString(),
    },
    {
      id: "m-launch-gonogo",
      title: "Insights Launch Go / No-Go",
      date: isoDay(toWorkday(addDays(now, 6))),
      startTime: "15:00",
      durationMin: 30,
      status: "scheduled",
      attendeeIds: [SELF_ID, "p-ava", "p-marcus", "p-daniel", "p-tomi"],
      tags: ["product"],
      colorSlot: 2,
      location: "Zoom",
      notes: "",
      sections: [],
      createdAt: now.toISOString(),
    },
  ]

  const day = (offset: number) => isoDay(addDays(now, offset))
  const created = (daysAgo: number) => subDays(now, daysAgo).toISOString()

  const tasks: Task[] = [
    // In progress
    { id: "t-01", title: "Draft SSO rollout plan for enterprise pilots", description: "Cover SAML + SCIM scope, pilot accounts, and the July cut-over window agreed in the strategy review.", status: "in-progress", priority: "urgent", assigneeId: "p-marcus", dueDate: day(2), labels: ["engineering"], meetingId: "m-strategy", order: 1, createdAt: created(6), completedAt: null },
    { id: "t-02", title: "Prototype summary-first onboarding flow", description: "Five-user test of the import-a-real-meeting first run.", status: "in-progress", priority: "high", assigneeId: "p-priya", dueDate: day(4), labels: ["design", "growth"], meetingId: "m-onboarding", order: 2, createdAt: created(5), completedAt: null },
    { id: "t-03", title: "Benchmark transcription model on smaller instances", description: "Compare quality and unit cost against the current fleet before the savings-plan commit.", status: "in-progress", priority: "medium", assigneeId: "p-tomi", dueDate: day(5), labels: ["engineering", "ops"], meetingId: "m-infra", order: 3, createdAt: created(4), completedAt: null },
    // Todo
    { id: "t-04", title: "Answer security questionnaire for sales", description: "Use the approved language from the compliance check-in; loop in legal for the residency question.", status: "todo", priority: "urgent", assigneeId: "p-alex", dueDate: day(1), labels: ["ops"], meetingId: "m-strategy", order: 1, createdAt: created(3), completedAt: null },
    { id: "t-05", title: "Write color-token codemod for dashboard package", description: "Semantic tokens first; component refactors follow next sprint.", status: "todo", priority: "high", assigneeId: "p-daniel", dueDate: day(3), labels: ["engineering", "design"], meetingId: "m-design", order: 2, createdAt: created(3), completedAt: null },
    { id: "t-06", title: "Spec shorter-trial experiment with extension offer", description: "Hypothesis, guardrails, and the cohort split Lena asked for.", status: "todo", priority: "medium", assigneeId: "p-lena", dueDate: day(4), labels: ["growth"], meetingId: "m-growth", order: 3, createdAt: created(2), completedAt: null },
    { id: "t-07", title: "Finish vendor register + chase missing DPAs", description: "Two vendors outstanding ahead of SOC 2 fieldwork.", status: "todo", priority: "high", assigneeId: "p-sofia", dueDate: day(2), labels: ["ops"], meetingId: "m-security", order: 4, createdAt: created(2), completedAt: null },
    { id: "t-08", title: "Draft partner-facing one-pager", description: "Push-only v1 scope, beta timeline, and shared-customer criteria.", status: "todo", priority: "medium", assigneeId: "p-ava", dueDate: day(6), labels: ["product"], meetingId: "m-partner", order: 5, createdAt: created(1), completedAt: null },
    { id: "t-09", title: "Refresh case-study page with Northway quote", description: "Blocked on legal approval of the logo usage.", status: "todo", priority: "low", assigneeId: "p-lena", dueDate: day(9), labels: ["growth"], meetingId: "m-growth", order: 6, createdAt: created(1), completedAt: null },
    // Review
    { id: "t-10", title: "Beta channel automation for mobile releases", description: "Removes the single-release-channel risk from the retro.", status: "review", priority: "high", assigneeId: "p-daniel", dueDate: day(1), labels: ["engineering"], meetingId: "m-retro", order: 1, createdAt: created(9), completedAt: null },
    { id: "t-11", title: "Cost anomaly alerts for cloud spend", description: "Alert finance channel on 15% week-over-week jumps.", status: "review", priority: "medium", assigneeId: "p-marcus", dueDate: day(2), labels: ["ops"], meetingId: "m-infra", order: 2, createdAt: created(7), completedAt: null },
    { id: "t-12", title: "Docs-export API draft spec", description: "Push summaries into Notion/Google Docs; partner review pending.", status: "review", priority: "medium", assigneeId: "p-ava", dueDate: day(3), labels: ["product"], meetingId: "m-customer", order: 3, createdAt: created(6), completedAt: null },
    // Backlog
    { id: "t-13", title: "Motion guidelines spec for design system", description: "Durations, easings, and reduced-motion behaviour across squads.", status: "backlog", priority: "medium", assigneeId: "p-priya", dueDate: null, labels: ["design"], meetingId: "m-design", order: 1, createdAt: created(12), completedAt: null },
    { id: "t-14", title: "Recurring meeting notes templates — discovery", description: "Exploration item from the customer deep dive.", status: "backlog", priority: "low", assigneeId: "p-sofia", dueDate: null, labels: ["product"], meetingId: "m-customer", order: 2, createdAt: created(11), completedAt: null },
    { id: "t-15", title: "Interviewer training cohort #2", description: "Three new interviewers before the September crunch.", status: "backlog", priority: "medium", assigneeId: "p-alex", dueDate: null, labels: ["ops"], meetingId: "m-hiring", order: 3, createdAt: created(10), completedAt: null },
    { id: "t-16", title: "Storage lifecycle policy review", description: "Archive cold data older than 12 months.", status: "backlog", priority: "low", assigneeId: "p-tomi", dueDate: null, labels: ["engineering", "ops"], meetingId: "m-infra", order: 4, createdAt: created(9), completedAt: null },
    { id: "t-17", title: "Permissions v1 design pass", description: "Sensible defaults for team plans; churn-risk mitigation.", status: "backlog", priority: "high", assigneeId: "p-priya", dueDate: null, labels: ["design", "product"], meetingId: "m-customer", order: 5, createdAt: created(8), completedAt: null },
    // Done
    { id: "t-18", title: "Ship onboarding checklist to 100%", description: "Winner of the Q2 experiment — 9% activation lift.", status: "done", priority: "high", assigneeId: "p-lena", dueDate: day(-2), labels: ["growth"], meetingId: "m-growth", order: 1, createdAt: created(16), completedAt: created(2) },
    { id: "t-19", title: "Access review automation for admin tools", description: "Closes one of the two SOC 2 control gaps.", status: "done", priority: "urgent", assigneeId: "p-marcus", dueDate: day(-3), labels: ["ops", "engineering"], meetingId: "m-security", order: 2, createdAt: created(15), completedAt: created(3) },
    { id: "t-20", title: "Help-centre articles for mobile launch", description: "Published before launch; kept ticket volume flat.", status: "done", priority: "medium", assigneeId: "p-sofia", dueDate: day(-8), labels: ["docs"], meetingId: "m-retro", order: 3, createdAt: created(20), completedAt: created(8) },
    { id: "t-21", title: "Card primitives + elevation scale", description: "New design-system foundations approved in sync.", status: "done", priority: "medium", assigneeId: "p-priya", dueDate: day(-6), labels: ["design"], meetingId: "m-design", order: 4, createdAt: created(19), completedAt: created(6) },
    { id: "t-22", title: "Cohort analysis: first-session activation", description: "Confirmed as the strongest conversion predictor.", status: "done", priority: "high", assigneeId: "p-tomi", dueDate: day(-5), labels: ["growth"], meetingId: "m-growth", order: 5, createdAt: created(14), completedAt: created(5) },
    { id: "t-23", title: "Update OKR doc with Q3 targets", description: "Activation 40%, five pilots committed; retention stretch.", status: "done", priority: "urgent", assigneeId: "p-alex", dueDate: day(-1), labels: ["product"], meetingId: "m-strategy", order: 6, createdAt: created(7), completedAt: created(1) },
    { id: "t-24", title: "Spot-instance migration for batch pipeline", description: "~9k/month savings with retry-safe checkpointing.", status: "done", priority: "high", assigneeId: "p-marcus", dueDate: day(-4), labels: ["engineering"], meetingId: "m-infra", order: 7, createdAt: created(13), completedAt: created(4) },
    { id: "t-25", title: "Offer-packet equity explainer refresh", description: "Answers the questions every candidate asks.", status: "done", priority: "low", assigneeId: "p-ava", dueDate: day(-9), labels: ["ops"], meetingId: "m-hiring", order: 8, createdAt: created(18), completedAt: created(9) },
    { id: "t-26", title: "Sample meeting for demo workspace", description: "Curated transcript with decisions, risks and actions.", status: "done", priority: "low", assigneeId: "p-alex", dueDate: day(-12), labels: ["docs"], meetingId: null, order: 9, createdAt: created(22), completedAt: created(12) },
  ]

  const decisions: Decision[] = [
    { id: "d-01", title: "Q3 focuses on insights + collaboration; mobile parked", detail: "Two headline themes only. Mobile app moves to the exploration backlog until enterprise push lands.", meetingId: "m-strategy", date: day(-1), ownerId: "p-ava", status: "adopted", impact: "high" },
    { id: "d-02", title: "SSO work pulled forward to July", detail: "Unblocks both active enterprise pilots ahead of security review.", meetingId: "m-strategy", date: day(-1), ownerId: "p-marcus", status: "adopted", impact: "high" },
    { id: "d-03", title: "Retention target is stretch, not committed", detail: "Activation and pilot count stay committed; retention reviewed monthly.", meetingId: "m-strategy", date: day(-1), ownerId: "p-alex", status: "adopted", impact: "medium" },
    { id: "d-04", title: "Two-week release train with Thursday code freeze", detail: "Retro outcome — removes weekend QA squeeze.", meetingId: "m-retro", date: day(-2), ownerId: "p-marcus", status: "adopted", impact: "medium" },
    { id: "d-05", title: "Semantic tokens migrate before component refactors", detail: "Keeps the design-system migration shippable in one sprint.", meetingId: "m-design", date: day(-4), ownerId: "p-priya", status: "adopted", impact: "medium" },
    { id: "d-06", title: "Ship onboarding checklist to all users", detail: "9% activation lift in the experiment; guardrails held.", meetingId: "m-growth", date: day(-6), ownerId: "p-lena", status: "adopted", impact: "medium" },
    { id: "d-07", title: "One-year savings plan for steady-state fleet", detail: "Locks ~18% off baseline compute; reviewed against growth forecast.", meetingId: "m-infra", date: day(-8), ownerId: "p-marcus", status: "adopted", impact: "high" },
    { id: "d-08", title: "Docs export ships this quarter", detail: "Eleven direct customer requests; small scoped v1.", meetingId: "m-customer", date: day(-12), ownerId: "p-ava", status: "adopted", impact: "medium" },
    { id: "d-09", title: "First-run imports a real meeting", detail: "Replaces the product tour; invites move to the first summary moment.", meetingId: "m-onboarding", date: day(-16), ownerId: "p-priya", status: "pending", impact: "high" },
    { id: "d-10", title: "Production access gated behind IdP", detail: "Closes the offboarding control gap before SOC 2 fieldwork.", meetingId: "m-security", date: day(-21), ownerId: "p-marcus", status: "adopted", impact: "high" },
    { id: "d-11", title: "Replace take-home with paired session", detail: "Trial for one month; measure onsite pass-through.", meetingId: "m-hiring", date: day(-27), ownerId: "p-alex", status: "revisited", impact: "low" },
    { id: "d-12", title: "Partner integration is push-only in v1", detail: "Two-way sync deferred until real usage data exists.", meetingId: "m-partner", date: day(-34), ownerId: "p-ava", status: "adopted", impact: "medium" },
  ]

  const risks: Risk[] = [
    { id: "r-01", title: "Single-vendor dependency in insights pipeline", detail: "Pricing or policy change at the transcription vendor would hit gross margin and roadmap. Renewal lands in September.", meetingId: "m-strategy", likelihood: 3, impact: 5, status: "mitigating", ownerId: "p-marcus", createdAt: created(6) },
    { id: "r-02", title: "Selling ahead of security readiness", detail: "Enterprise pilots expect SSO/audit answers legal hasn't fully signed off.", meetingId: "m-strategy", likelihood: 3, impact: 4, status: "open", ownerId: "p-alex", createdAt: created(6) },
    { id: "r-03", title: "QA squeeze pattern → team burnout", detail: "Final-weekend testing recurred across the last three launches.", meetingId: "m-retro", likelihood: 4, impact: 3, status: "mitigating", ownerId: "p-marcus", createdAt: created(9) },
    { id: "r-04", title: "Push opt-in under 30%", detail: "Re-engagement loops underpowered on mobile.", meetingId: "m-retro", likelihood: 4, impact: 2, status: "open", ownerId: "p-lena", createdAt: created(9) },
    { id: "r-05", title: "Dark-mode contrast failures", detail: "Muted text token fails on three surfaces; accessibility exposure.", meetingId: "m-design", likelihood: 5, impact: 2, status: "mitigating", ownerId: "p-priya", createdAt: created(11) },
    { id: "r-06", title: "Storage growth compounding 18%/mo", detail: "Threatens the margin story ahead of the September board meeting.", meetingId: "m-infra", likelihood: 4, impact: 4, status: "open", ownerId: "p-tomi", createdAt: created(13) },
    { id: "r-07", title: "Permissions confusion on team plans", detail: "Admins unsure who sees which meeting — correlated with churned accounts.", meetingId: "m-customer", likelihood: 3, impact: 4, status: "open", ownerId: "p-sofia", createdAt: created(15) },
    { id: "r-08", title: "Calendar-import edge cases", detail: "Instant-import first run may break for unsupported providers.", meetingId: "m-onboarding", likelihood: 3, impact: 3, status: "mitigating", ownerId: "p-daniel", createdAt: created(17) },
    { id: "r-09", title: "Contractor offboarding gap", detail: "Three accounts stayed active post end-date; SOC 2 control gap.", meetingId: "m-security", likelihood: 2, impact: 5, status: "resolved", ownerId: "p-marcus", createdAt: created(22) },
    { id: "r-10", title: "Partner legal review may add two weeks", detail: "Private-beta date slips if the spec review stalls.", meetingId: "m-partner", likelihood: 3, impact: 2, status: "open", ownerId: "p-ava", createdAt: created(30) },
  ]

  const events: CalendarEvent[] = [
    { id: "e-01", title: "Deep work — insights spec", date: day(0), startTime: "08:30", durationMin: 90, kind: "focus", colorSlot: 2, meetingId: null },
    { id: "e-02", title: "Board call prep", date: day(1), startTime: "16:00", durationMin: 45, kind: "external", colorSlot: 6, meetingId: null },
    { id: "e-03", title: "Deep work — recap writing", date: day(2), startTime: "09:00", durationMin: 60, kind: "focus", colorSlot: 2, meetingId: null },
    { id: "e-04", title: "Northway pilot check-in", date: day(4), startTime: "11:30", durationMin: 30, kind: "external", colorSlot: 8, meetingId: null },
    { id: "e-05", title: "Deep work — roadmap narrative", date: day(7), startTime: "08:30", durationMin: 120, kind: "focus", colorSlot: 2, meetingId: null },
    { id: "e-06", title: "Arclight procurement call", date: day(-2), startTime: "15:00", durationMin: 30, kind: "external", colorSlot: 6, meetingId: null },
  ]

  return {
    people: PEOPLE,
    meetings: [...upcoming, ...meetings],
    tasks,
    decisions,
    risks,
    events,
  }
}

export function buildSeedNotifications(): AppNotification[] {
  const now = new Date()
  const at = (minAgo: number) => new Date(now.getTime() - minAgo * 60_000).toISOString()
  return [
    { id: "n-01", title: "Priya commented on Q3 Product Strategy Review", body: "“Can we make sure the exploration backlog is actually visible somewhere?”", createdAt: at(38), read: false, kind: "mention" },
    { id: "n-02", title: "Summary ready", body: "Insights for “Mobile Launch Retrospective” finished processing.", createdAt: at(150), read: false, kind: "meeting" },
    { id: "n-03", title: "Task assigned to you", body: "Marcus assigned “Answer security questionnaire for sales”.", createdAt: at(320), read: true, kind: "task" },
    { id: "n-04", title: "Weekly digest", body: "Last week: 4 meetings, 9 decisions, 12 action items captured.", createdAt: at(60 * 26), read: true, kind: "digest" },
  ]
}
