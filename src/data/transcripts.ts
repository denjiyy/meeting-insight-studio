/**
 * Topic packs used to build realistic transcripts. Lines intentionally include
 * decision / risk / action phrasing so the fake-AI engine has real material to
 * "find". `{name}` is replaced with a random attendee's first name at build time.
 */

export interface TopicPack {
  key: string
  title: string
  tags: string[]
  location: string
  sections: { title: string; lines: string[] }[]
}

export const TOPIC_PACKS: TopicPack[] = [
  {
    key: "strategy",
    title: "Q3 Product Strategy Review",
    tags: ["product", "leadership"],
    location: "Boardroom · Zoom bridge",
    sections: [
      {
        title: "Opening & goals recap",
        lines: [
          "Welcome everyone, the goal today is to lock the Q3 roadmap and make sure the insights launch has a clear owner.",
          "Quick recap: activation improved to 34 percent last month, but weekly retention is flat and enterprise interest keeps growing.",
          "Before we dive in, remember we agreed last quarter to keep the roadmap to three themes maximum so the team stays focused.",
        ],
      },
      {
        title: "Roadmap themes",
        lines: [
          "The first theme is the insights engine — customers keep telling {name} that summaries are the reason they signed up.",
          "Second theme is collaboration: comments, highlights and shared boards, because that's what pulls whole teams into the product.",
          "I think we should park the mobile app for now; it's a distraction from the enterprise push and the team is already stretched.",
          "Agreed — we go with insights and collaboration as the two headline themes, and mobile moves to the exploration backlog.",
          "One concern from my side: the insights pipeline still depends on a single vendor, and that's a real dependency risk if pricing changes.",
        ],
      },
      {
        title: "Enterprise readiness",
        lines: [
          "Enterprise prospects are asking about SSO, audit logs and data residency before they'll even start a pilot.",
          "The risk is that we sell ahead of what security review can support — legal flagged two open items from the last audit.",
          "We decided to bring the SSO work forward into July so the two active pilots aren't blocked.",
          "{name} will draft the security questionnaire answers and share them with the sales team by Friday.",
        ],
      },
      {
        title: "Metrics & targets",
        lines: [
          "For Q3 the proposal is: activation to 40 percent, weekly retention to 27 percent, and five enterprise pilots signed.",
          "Those retention targets feel aggressive given the summer dip — my worry is we set the team up to miss.",
          "Let's keep activation and pilots as committed targets, and treat retention as a stretch goal we review monthly.",
          "Approved — I'll update the OKR doc tonight so everything is visible before planning on Monday.",
        ],
      },
      {
        title: "Wrap-up",
        lines: [
          "To close: two themes locked, SSO pulled forward, retention as stretch — {name} owns the recap.",
          "I'll schedule the follow-up strategy check-in for the first week of August so we can course-correct early.",
          "Thanks everyone, great session — notes and action items will be in the studio within the hour.",
        ],
      },
    ],
  },
  {
    key: "retro",
    title: "Mobile Launch Retrospective",
    tags: ["product", "engineering"],
    location: "Studio 2",
    sections: [
      {
        title: "What went well",
        lines: [
          "The beta waitlist converted at 61 percent, which is the best launch funnel we've ever had.",
          "Crash-free sessions stayed above 99.4 percent all week — the staged rollout strategy clearly paid off.",
          "Support tickets stayed manageable because {name} wrote the help-centre articles before launch instead of after.",
        ],
      },
      {
        title: "What hurt",
        lines: [
          "Review approval delayed us four days — the risk of a single release channel is now obvious to everyone.",
          "Push notification opt-in came in under 30 percent, which is a concern for the re-engagement loops.",
          "QA was squeezed into the final weekend and that's a pattern we keep repeating; it's becoming a real burnout risk.",
        ],
      },
      {
        title: "Improvements",
        lines: [
          "We agreed to move to a two-week release train with a hard code-freeze on Thursdays.",
          "{name} will set up the beta channel automation so review delays never block a launch date again.",
          "Action item: rewrite the notification pre-prompt copy and A/B test it in the next release.",
        ],
      },
    ],
  },
  {
    key: "design",
    title: "Design System Sync",
    tags: ["design", "engineering"],
    location: "Figma huddle",
    sections: [
      {
        title: "Component audit",
        lines: [
          "The audit found 14 button variants in production — six aren't in the library at all.",
          "Dark mode contrast fails on the muted text token in three surfaces; that's an accessibility risk we should treat as serious.",
          "{name} walked through the new card primitives and the elevation scale finally feels coherent.",
        ],
      },
      {
        title: "Token migration",
        lines: [
          "We decided to migrate to semantic tokens first and leave component refactors for the following sprint.",
          "The dependency on the old theming package is the main blocker — it pins us to the legacy build.",
          "I'll write the codemod for the color tokens and run it against the dashboard package by Wednesday.",
        ],
      },
      {
        title: "Next cycle",
        lines: [
          "Motion guidelines are the gap now; every squad is inventing their own transitions.",
          "Agreed: {name} owns a motion spec draft, and we review it at the next sync.",
          "Let's book a joint review with the mobile team so the spec covers both platforms.",
        ],
      },
    ],
  },
  {
    key: "growth",
    title: "Weekly Growth Standup",
    tags: ["growth"],
    location: "Zoom",
    sections: [
      {
        title: "Funnel numbers",
        lines: [
          "Signups are up 12 percent week over week, mostly from the comparison landing pages.",
          "Trial-to-paid dipped to 8.1 percent — my concern is the new pricing page is burying the annual plan.",
          "{name} pulled the cohort data and activation within the first session is still the strongest predictor of conversion.",
        ],
      },
      {
        title: "Experiments",
        lines: [
          "The onboarding checklist test won with a 9 percent lift, so we agreed to ship it to everyone.",
          "Next experiment: shorter trial with an extension offer — {name} will draft the spec by Thursday.",
          "The referral loop is still underperforming; there's a risk we're paying out credits with no incremental invites.",
        ],
      },
      {
        title: "Content & channels",
        lines: [
          "The meeting-templates blog post ranks on page one now and drives about 400 signups a month.",
          "We'll double down on comparison keywords next month and let the brand campaign rest.",
          "Action: refresh the case-study page with the Northway logo and quote once legal approves.",
        ],
      },
    ],
  },
  {
    key: "infra",
    title: "Infrastructure Cost Review",
    tags: ["engineering", "ops"],
    location: "War room",
    sections: [
      {
        title: "Spend breakdown",
        lines: [
          "Cloud spend hit 48k last month — transcription compute is now 40 percent of the bill.",
          "The batch pipeline runs on on-demand instances all weekend, which is pure waste.",
          "{name} flagged that storage growth is compounding at 18 percent monthly; that's a risk to the gross margin story.",
        ],
      },
      {
        title: "Options",
        lines: [
          "Moving batch jobs to spot instances saves an estimated 9k monthly with manageable interruption risk.",
          "We decided to commit to a one-year savings plan for the steady-state fleet.",
          "I'll set up the cost anomaly alerts so finance stops finding surprises before we do.",
        ],
      },
      {
        title: "Follow-ups",
        lines: [
          "Action item: {name} will benchmark the new transcription model on the smaller instance family by next Friday.",
          "We'll review the storage lifecycle policy next month — cold data older than a year moves to archive.",
          "If margins don't improve by the September board meeting, that becomes a serious conversation.",
        ],
      },
    ],
  },
  {
    key: "customer",
    title: "Customer Feedback Deep Dive",
    tags: ["customer", "product"],
    location: "Studio 1",
    sections: [
      {
        title: "Themes from interviews",
        lines: [
          "Across 14 interviews, the top request is exporting summaries straight into their own docs tools.",
          "Admins are worried about who can see which meeting — permissions confusion is a churn risk for team plans.",
          "{name} noticed every power user has built a manual workaround for recurring meeting notes.",
        ],
      },
      {
        title: "Prioritisation",
        lines: [
          "We agreed the docs export ships this quarter — it's small and directly requested by eleven customers.",
          "Permissions need a proper design pass; {name} will scope a v1 with sensible defaults by next week.",
          "Recurring notes templates go on the exploration list until we see more demand.",
        ],
      },
      {
        title: "Closing the loop",
        lines: [
          "Action: send a follow-up note to every interviewee with what we're shipping and when.",
          "Support will tag related tickets so we can measure whether the export actually reduces contact rate.",
          "Let's rerun this deep dive in eight weeks to check the themes moved.",
        ],
      },
    ],
  },
  {
    key: "onboarding",
    title: "Onboarding Flow Workshop",
    tags: ["design", "growth"],
    location: "Whiteboard room",
    sections: [
      {
        title: "Current funnel",
        lines: [
          "Drop-off is worst on the workspace-invite step — 38 percent of new owners never invite anyone.",
          "Solo users still hit team-oriented empty states, and it clearly reads as a dead end.",
          "{name} showed session replays where people paste an agenda and expect magic to happen immediately.",
        ],
      },
      {
        title: "Redesign directions",
        lines: [
          "We decided to make the first-run experience import a real meeting instead of a fake tour.",
          "Invites move to a moment of value — right after the first summary, not during signup.",
          "There's a risk the instant-import path breaks for calendar providers we don't support yet.",
        ],
      },
      {
        title: "Commitments",
        lines: [
          "{name} will prototype the summary-first flow and test it with five users by the end of next week.",
          "Engineering will spike the calendar import edge cases in parallel to de-risk the build.",
          "We review results in two weeks and only then commit the full sprint.",
        ],
      },
    ],
  },
  {
    key: "security",
    title: "Security & Compliance Check-in",
    tags: ["ops", "engineering"],
    location: "Zoom",
    sections: [
      {
        title: "Audit status",
        lines: [
          "SOC 2 fieldwork starts on the 14th, and two controls still show gaps: offboarding and vendor review.",
          "The offboarding gap is a serious risk — three contractor accounts stayed active after their end dates.",
          "{name} confirmed the access review automation is live for the core admin tools.",
        ],
      },
      {
        title: "Remediation",
        lines: [
          "We decided to gate all production access behind the identity provider by the end of the month.",
          "Action item: {name} will finish the vendor register and chase the two missing DPAs this week.",
          "Pen-test findings are down to two mediums; both have fixes in review already.",
        ],
      },
      {
        title: "Enterprise asks",
        lines: [
          "Prospects keep asking for data residency options — we agreed to publish a transparent roadmap note instead of promising dates.",
          "Legal wants a single source of truth for subprocessors, so that page moves into the docs site.",
          "Next check-in in two weeks, right before fieldwork begins.",
        ],
      },
    ],
  },
  {
    key: "hiring",
    title: "Hiring Pipeline Review",
    tags: ["ops", "leadership"],
    location: "Studio 3",
    sections: [
      {
        title: "Open roles",
        lines: [
          "The senior backend role has been open 62 days — the pipeline is healthy at top but collapses at onsite.",
          "Design hiring is ahead of plan; {name} closed the product designer offer yesterday.",
          "My concern is interviewer load: four engineers carry 80 percent of the interviews and it's showing.",
        ],
      },
      {
        title: "Process changes",
        lines: [
          "We agreed to replace the take-home with a paired working session and measure pass-through for a month.",
          "Action: {name} will train three new interviewers so the load spreads before the September crunch.",
          "Offer packets get a refreshed equity explainer — candidates keep asking the same questions.",
        ],
      },
      {
        title: "Targets",
        lines: [
          "Plan of record stays at four hires this quarter; backend is the only at-risk role.",
          "If the onsite pass rate doesn't improve in four weeks, we engage the external recruiter.",
          "I'll update the hiring dashboard so leads see conversion by stage weekly.",
        ],
      },
    ],
  },
  {
    key: "partner",
    title: "Partner Integration Kickoff",
    tags: ["product", "engineering"],
    location: "Zoom · partner call",
    sections: [
      {
        title: "Scope",
        lines: [
          "The integration pushes finished summaries into the partner's workspace as native documents.",
          "Their API rate limits are the main unknown — batch backfills could hit them fast.",
          "We agreed the v1 scope is push-only; two-way sync waits for real usage data.",
        ],
      },
      {
        title: "Timeline & owners",
        lines: [
          "Target is a private beta in six weeks with five shared customers.",
          "{name} owns the API client and will have the auth flow working by the end of next week.",
          "The partner's team will review our draft spec on Thursday — risk is their legal review adds two weeks.",
        ],
      },
      {
        title: "Go-to-market",
        lines: [
          "Marketing wants a joint announcement; we decided to hold it until beta metrics look solid.",
          "Action: draft the partner-facing one-pager and share it with their PM this week.",
          "Success metric for the beta is 30 percent of shared customers connecting within a month.",
        ],
      },
    ],
  },
]
