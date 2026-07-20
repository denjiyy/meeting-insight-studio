import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, ChevronUp, Highlighter, Mic, Search, X } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { formatClock } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import type { Meeting, TranscriptSegment } from "@/types"
import { TranscriptSegmentRow } from "./transcript-segment"

export type TranscriptJump = (sectionId: string, segmentId: string) => void

interface TranscriptPanelProps {
  meeting: Meeting
  onReady?: (jump: TranscriptJump) => void
}

export function TranscriptPanel({ meeting, onReady }: TranscriptPanelProps) {
  const { peopleById, updateSegment } = useData()
  const { openTaskDialog } = useOverlays()

  const [query, setQuery] = useState("")
  const [activeMatch, setActiveMatch] = useState(0)
  const [speakerFilter, setSpeakerFilter] = useState<Set<string>>(new Set())
  const [highlightsOnly, setHighlightsOnly] = useState(false)
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [commentingId, setCommentingId] = useState<string | null>(null)
  const [flashId, setFlashId] = useState<string | null>(null)

  const searchRef = useRef<HTMLInputElement>(null)
  const nodesRef = useRef(new Map<string, HTMLDivElement>())
  const flashTimer = useRef<number | undefined>(undefined)

  const attendees = meeting.attendeeIds
    .map((id) => peopleById.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const segmentVisible = useCallback(
    (seg: TranscriptSegment) =>
      (speakerFilter.size === 0 || speakerFilter.has(seg.speakerId)) &&
      (!highlightsOnly || seg.highlighted),
    [speakerFilter, highlightsOnly],
  )

  /** Sections with only their currently-visible segments. */
  const visibleSections = useMemo(
    () =>
      meeting.sections
        .map((sec) => ({ ...sec, segments: sec.segments.filter(segmentVisible) }))
        .filter((sec) => sec.segments.length > 0),
    [meeting.sections, segmentVisible],
  )

  const flatVisible = useMemo(
    () =>
      visibleSections.flatMap((sec) =>
        collapsed.has(sec.id) && !query ? [] : sec.segments.map((seg) => ({ section: sec, segment: seg })),
      ),
    [visibleSections, collapsed, query],
  )

  const term = query.trim()
  const matches = useMemo(
    () =>
      term.length < 2
        ? []
        : flatVisible.filter(({ segment }) => segment.text.toLowerCase().includes(term.toLowerCase())),
    [flatVisible, term],
  )

  useEffect(() => setActiveMatch(0), [term])

  const scrollTo = useCallback((segmentId: string, behavior: ScrollBehavior = "smooth") => {
    const node = nodesRef.current.get(segmentId)
    node?.scrollIntoView({ behavior, block: "center" })
  }, [])

  // Keep the active search match in view.
  useEffect(() => {
    const match = matches[activeMatch]
    if (match) scrollTo(match.segment.id)
  }, [activeMatch, matches, scrollTo])

  const flash = useCallback((segmentId: string) => {
    window.clearTimeout(flashTimer.current)
    setFlashId(segmentId)
    flashTimer.current = window.setTimeout(() => setFlashId(null), 1100)
  }, [])

  const jump = useCallback<TranscriptJump>(
    (sectionId, segmentId) => {
      setCollapsed((prev) => {
        if (!prev.has(sectionId)) return prev
        const next = new Set(prev)
        next.delete(sectionId)
        return next
      })
      setSelectedId(segmentId)
      // Wait a frame so a just-expanded section has rendered its rows.
      window.setTimeout(() => {
        scrollTo(segmentId)
        flash(segmentId)
      }, 60)
    },
    [scrollTo, flash],
  )

  useEffect(() => onReady?.(jump), [jump, onReady])

  const moveSelection = useCallback(
    (dir: 1 | -1) => {
      if (flatVisible.length === 0) return
      const idx = flatVisible.findIndex(({ segment }) => segment.id === selectedId)
      const next = idx === -1 ? (dir === 1 ? 0 : flatVisible.length - 1) : Math.min(flatVisible.length - 1, Math.max(0, idx + dir))
      const target = flatVisible[next]
      if (target) {
        setSelectedId(target.segment.id)
        scrollTo(target.segment.id)
      }
    },
    [flatVisible, selectedId, scrollTo],
  )

  const selected = useMemo(() => {
    for (const sec of meeting.sections) {
      const seg = sec.segments.find((s) => s.id === selectedId)
      if (seg) return { section: sec, segment: seg }
    }
    return null
  }, [meeting.sections, selectedId])

  useShortcuts(
    [
      { combo: "/", handler: () => searchRef.current?.focus() },
      { combo: "arrowdown", handler: () => moveSelection(1) },
      { combo: "arrowup", handler: () => moveSelection(-1) },
      { combo: "j", handler: () => moveSelection(1) },
      { combo: "k", handler: () => moveSelection(-1) },
      {
        combo: "h",
        handler: () => {
          if (!selected) return
          updateSegment(
            meeting.id,
            selected.section.id,
            selected.segment.id,
            { highlighted: !selected.segment.highlighted },
            selected.segment.highlighted ? "Remove highlight" : "Highlight line",
          )
        },
      },
      { combo: "c", handler: () => selected && setCommentingId(selected.segment.id) },
      {
        combo: "t",
        handler: () => {
          if (!selected) return
          const { segment } = selected
          openTaskDialog({
            title: segment.text.length > 90 ? `${segment.text.slice(0, 87)}…` : segment.text,
            description: `From “${meeting.title}” at ${formatClock(segment.atSec)}.`,
            meetingId: meeting.id,
            assigneeId: segment.speakerId,
            status: "todo",
          })
        },
      },
      { combo: "e", handler: () => selected && setEditingId(selected.segment.id) },
      { combo: "escape", handler: () => setSelectedId(null) },
    ],
    editingId === null,
  )

  const toggleSpeaker = (id: string) => {
    setSpeakerFilter((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allCollapsed = visibleSections.length > 0 && visibleSections.every((sec) => collapsed.has(sec.id))

  if (meeting.sections.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState
          icon={Mic}
          title="No transcript yet"
          description="This meeting hasn't happened. Once it's recorded, the transcript and AI insights will appear here."
        />
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Toolbar */}
      <div className="shrink-0 space-y-2 border-b border-border/70 p-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches.length > 0) {
                  e.preventDefault()
                  setActiveMatch((i) => (i + (e.shiftKey ? -1 : 1) + matches.length) % matches.length)
                }
                if (e.key === "Escape") {
                  setQuery("")
                  ;(e.target as HTMLInputElement).blur()
                }
              }}
              placeholder="Search transcript…  ( / )"
              className="h-8 pl-8 pr-8"
              aria-label="Search transcript"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          {term.length >= 2 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="tabular-nums">
                {matches.length === 0 ? "0/0" : `${activeMatch + 1}/${matches.length}`}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Previous match"
                disabled={matches.length === 0}
                onClick={() => setActiveMatch((i) => (i - 1 + matches.length) % matches.length)}
              >
                <ChevronUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Next match"
                disabled={matches.length === 0}
                onClick={() => setActiveMatch((i) => (i + 1) % matches.length)}
              >
                <ChevronDown />
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {attendees.map((person) => {
            const active = speakerFilter.has(person.id)
            return (
              <Tooltip key={person.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={`Filter by ${person.name}`}
                    onClick={() => toggleSpeaker(person.id)}
                    className={cn(
                      "rounded-full transition-all",
                      active ? "ring-2 ring-primary ring-offset-1 ring-offset-card" : "opacity-75 hover:opacity-100",
                    )}
                  >
                    <UserAvatar person={person} size="sm" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{person.name}</TooltipContent>
              </Tooltip>
            )
          })}
          <div className="mx-1 h-4 w-px bg-border" aria-hidden />
          <Button
            variant={highlightsOnly ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={highlightsOnly}
            onClick={() => setHighlightsOnly((v) => !v)}
            className={cn(highlightsOnly && "text-chart-3")}
          >
            <Highlighter /> Highlights
          </Button>
          <div className="flex-1" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={allCollapsed ? "Expand all sections" : "Collapse all sections"}
                onClick={() =>
                  setCollapsed(allCollapsed ? new Set() : new Set(visibleSections.map((s) => s.id)))
                }
                className="text-muted-foreground"
              >
                {allCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{allCollapsed ? "Expand all" : "Collapse all"}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Sections */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3" role="list" aria-label="Transcript">
        {visibleSections.length === 0 ? (
          <EmptyState
            icon={Highlighter}
            title="Nothing matches the filters"
            description="Clear the speaker or highlight filters to see the full conversation."
            actionLabel="Clear filters"
            onAction={() => {
              setSpeakerFilter(new Set())
              setHighlightsOnly(false)
            }}
          />
        ) : (
          visibleSections.map((section) => {
            const isCollapsed = collapsed.has(section.id) && !query
            const first = section.segments[0]
            return (
              <section key={section.id} className="mb-1.5">
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() =>
                    setCollapsed((prev) => {
                      const next = new Set(prev)
                      if (next.has(section.id)) next.delete(section.id)
                      else next.add(section.id)
                      return next
                    })
                  }
                  className="sticky top-0 z-10 flex w-full items-center gap-2 rounded-lg glass px-2.5 py-2 text-left transition-colors hover:bg-accent/60"
                >
                  <motion.span
                    animate={{ rotate: isCollapsed ? -90 : 0 }}
                    transition={{ duration: 0.18 }}
                    className="text-muted-foreground"
                  >
                    <ChevronDown className="size-3.5" />
                  </motion.span>
                  <span className="flex-1 truncate text-xs font-semibold uppercase tracking-wide text-foreground/80">
                    {section.title}
                  </span>
                  {first && (
                    <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
                      {formatClock(first.atSec)}
                    </span>
                  )}
                  <span className="rounded-full bg-muted px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground">
                    {section.segments.length}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-0.5 py-1.5">
                        {section.segments.map((segment) => (
                          <TranscriptSegmentRow
                            key={segment.id}
                            meeting={meeting}
                            section={section}
                            segment={segment}
                            selected={selectedId === segment.id}
                            editing={editingId === segment.id}
                            commentOpen={commentingId === segment.id}
                            flashed={flashId === segment.id}
                            searchTerm={term.length >= 2 ? term : ""}
                            isActiveMatch={matches[activeMatch]?.segment.id === segment.id}
                            onSelect={() => setSelectedId(segment.id)}
                            onStartEdit={() => setEditingId(segment.id)}
                            onStopEdit={() => setEditingId(null)}
                            onCommentOpenChange={(open) => setCommentingId(open ? segment.id : null)}
                            registerNode={(el) => {
                              if (el) nodesRef.current.set(segment.id, el)
                              else nodesRef.current.delete(segment.id)
                            }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}
