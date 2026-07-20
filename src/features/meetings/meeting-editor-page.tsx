import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, CalendarClock, Clock, MapPin, Share2 } from "lucide-react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { toast } from "sonner"

import { PageTransition } from "@/components/shared/page-transition"
import { AvatarStack } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useInsights } from "@/hooks/use-insights"
import { useIsMobile } from "@/hooks/use-media-query"
import { formatDay, formatDuration, formatTimeRange } from "@/lib/dates"
import { useData } from "@/store/data-context"
import type { Meeting } from "@/types"
import { DetailsPanel } from "./details-panel"
import { InsightsPanel } from "./insights-panel"
import { NotesPanel } from "./notes-panel"
import { TranscriptPanel, type TranscriptJump } from "./transcript-panel"

function EditableTitle({ meeting }: { meeting: Meeting }) {
  const { updateItem } = useData()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(meeting.title)

  const commit = () => {
    const title = draft.trim()
    if (title && title !== meeting.title) {
      updateItem("meetings", meeting.id, { title }, "Rename meeting")
    } else {
      setDraft(meeting.title)
    }
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit()
          if (e.key === "Escape") {
            setDraft(meeting.title)
            setEditing(false)
          }
        }}
        autoFocus
        aria-label="Meeting title"
        className="w-full min-w-0 rounded-md border border-primary/40 bg-transparent px-1.5 py-0.5 text-lg font-semibold tracking-tight outline-none ring-2 ring-ring/30"
      />
    )
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => {
            setDraft(meeting.title)
            setEditing(true)
          }}
          className="max-w-full truncate rounded-md px-1.5 py-0.5 text-left text-lg font-semibold tracking-tight transition-colors hover:bg-accent/60"
        >
          {meeting.title}
        </button>
      </TooltipTrigger>
      <TooltipContent>Click to rename</TooltipContent>
    </Tooltip>
  )
}

export function MeetingEditorPage() {
  const { meetingId } = useParams<{ meetingId: string }>()
  const { data, peopleById } = useData()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [searchParams, setSearchParams] = useSearchParams()

  const meeting = data.meetings.find((m) => m.id === meetingId)
  const jumpRef = useRef<TranscriptJump | null>(null)
  const registerJump = useCallback((jump: TranscriptJump) => {
    jumpRef.current = jump
  }, [])
  const handleJump = useCallback<TranscriptJump>((sectionId, segmentId) => {
    jumpRef.current?.(sectionId, segmentId)
  }, [])

  // Deep link from global search: /app/meetings/:id?segment=<id>
  const pendingSegment = searchParams.get("segment")
  useEffect(() => {
    if (!pendingSegment || !meeting) return
    const section = meeting.sections.find((sec) => sec.segments.some((s) => s.id === pendingSegment))
    if (section) {
      const t = window.setTimeout(() => jumpRef.current?.(section.id, pendingSegment), 250)
      setSearchParams({}, { replace: true })
      return () => window.clearTimeout(t)
    }
    setSearchParams({}, { replace: true })
  }, [pendingSegment, meeting, setSearchParams])

  // All hooks above must run unconditionally; bail out only after.
  const fallbackMeeting = meeting ?? data.meetings[0]
  const { insights, generating } = useInsights(
    fallbackMeeting ?? {
      id: "empty",
      title: "",
      date: "2026-01-01",
      startTime: "09:00",
      durationMin: 30,
      status: "scheduled",
      attendeeIds: [],
      tags: [],
      colorSlot: 1,
      location: "",
      notes: "",
      sections: [],
      createdAt: "",
    },
  )

  useEffect(() => {
    if (!meeting) navigate("/app/meetings", { replace: true })
  }, [meeting, navigate])
  if (!meeting) return null

  const attendees = meeting.attendeeIds
    .map((id) => peopleById.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const share = () => {
    void navigator.clipboard?.writeText(window.location.href).catch(() => undefined)
    toast.success("Share link copied", {
      description: "In this demo the link opens the same local workspace.",
    })
  }

  const sidePanels = (
    <Tabs defaultValue="insights" className="flex h-full min-h-0 flex-col">
      <TabsList className="mx-3 mt-3 grid shrink-0 grid-cols-3">
        <TabsTrigger value="insights" className="text-xs">
          Insights
        </TabsTrigger>
        <TabsTrigger value="notes" className="text-xs">
          Notes
        </TabsTrigger>
        <TabsTrigger value="details" className="text-xs">
          Details
        </TabsTrigger>
      </TabsList>
      <TabsContent value="insights" className="min-h-0 flex-1">
        <InsightsPanel meeting={meeting} insights={insights} generating={generating} onJump={handleJump} />
      </TabsContent>
      <TabsContent value="notes" className="min-h-0 flex-1">
        <NotesPanel meeting={meeting} />
      </TabsContent>
      <TabsContent value="details" className="min-h-0 flex-1">
        <DetailsPanel meeting={meeting} />
      </TabsContent>
    </Tabs>
  )

  return (
    <PageTransition className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-border/70 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" asChild className="shrink-0 text-muted-foreground">
            <Link to="/app/meetings" aria-label="Back to meetings">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="min-w-0 flex-1">
            <EditableTitle meeting={meeting} />
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="size-3" aria-hidden />
                {formatDay(meeting.date)} · {formatTimeRange(meeting.date, meeting.startTime, meeting.durationMin)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" aria-hidden />
                {formatDuration(meeting.durationMin)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" aria-hidden />
                {meeting.location}
              </span>
              {meeting.status === "scheduled" && (
                <Badge variant="secondary" className="text-[10px]">
                  Scheduled
                </Badge>
              )}
            </div>
          </div>
          <AvatarStack people={attendees} max={4} className="hidden sm:flex" />
          <Button variant="outline" size="sm" onClick={share} className="shrink-0">
            <Share2 /> <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1">
        {isMobile ? (
          <Tabs defaultValue="transcript" className="flex h-full min-h-0 flex-col">
            <TabsList className="mx-3 mt-3 grid shrink-0 grid-cols-2">
              <TabsTrigger value="transcript" className="text-xs">
                Transcript
              </TabsTrigger>
              <TabsTrigger value="panels" className="text-xs">
                Insights & Notes
              </TabsTrigger>
            </TabsList>
            <TabsContent value="transcript" className="min-h-0 flex-1">
              <TranscriptPanel meeting={meeting} onReady={registerJump} />
            </TabsContent>
            <TabsContent value="panels" className="min-h-0 flex-1">
              {sidePanels}
            </TabsContent>
          </Tabs>
        ) : (
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize="62%" minSize="40%">
              <TranscriptPanel meeting={meeting} onReady={registerJump} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="38%" minSize="26%">
              {sidePanels}
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </PageTransition>
  )
}
