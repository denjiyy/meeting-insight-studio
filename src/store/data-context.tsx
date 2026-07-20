import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react"

import { buildSeedData } from "@/data/seed"
import { SELF_ID } from "@/data/people"
import { uid } from "@/lib/id"
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage"
import type { ID, Meeting, Person, SegmentComment, TranscriptSegment, WorkspaceData } from "@/types"

/**
 * Workspace store: a single reducer with snapshot-based undo/redo (structural
 * sharing keeps snapshots cheap) and debounced localStorage persistence.
 */

const HISTORY_LIMIT = 60

interface HistoryEntry {
  data: WorkspaceData
  label: string
}

interface HistoryState {
  past: HistoryEntry[]
  present: WorkspaceData
  future: HistoryEntry[]
  /** Label of the change that produced `present` (for undo toasts). */
  lastLabel: string
}

type Action =
  | { type: "apply"; label: string; updater: (d: WorkspaceData) => WorkspaceData }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; data: WorkspaceData }

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case "apply": {
      const next = action.updater(state.present)
      if (next === state.present) return state
      return {
        past: [...state.past.slice(-HISTORY_LIMIT + 1), { data: state.present, label: state.lastLabel }],
        present: next,
        future: [],
        lastLabel: action.label,
      }
    }
    case "undo": {
      const prev = state.past[state.past.length - 1]
      if (!prev) return state
      return {
        past: state.past.slice(0, -1),
        present: prev.data,
        future: [{ data: state.present, label: state.lastLabel }, ...state.future],
        lastLabel: prev.label,
      }
    }
    case "redo": {
      const next = state.future[0]
      if (!next) return state
      return {
        past: [...state.past, { data: state.present, label: state.lastLabel }],
        present: next.data,
        future: state.future.slice(1),
        lastLabel: next.label,
      }
    }
    case "reset":
      return { past: [], present: action.data, future: [], lastLabel: "Reset demo data" }
  }
}

type Collection = "meetings" | "tasks" | "decisions" | "risks" | "events"
type ItemOf<K extends Collection> = WorkspaceData[K][number]

export interface DataContextValue {
  data: WorkspaceData
  peopleById: Map<ID, Person>
  self: Person
  canUndo: boolean
  canRedo: boolean
  /** Label describing what an undo would revert. */
  undoLabel: string | null
  redoLabel: string | null
  apply: (label: string, updater: (d: WorkspaceData) => WorkspaceData) => void
  undo: () => string | null
  redo: () => string | null
  resetData: () => void
  addItem: <K extends Collection>(coll: K, item: ItemOf<K>, label: string) => void
  updateItem: <K extends Collection>(
    coll: K,
    id: ID,
    patch: Partial<ItemOf<K>> | ((item: ItemOf<K>) => ItemOf<K>),
    label: string,
  ) => void
  removeItem: (coll: Collection, id: ID, label: string) => void
  updateSegment: (
    meetingId: ID,
    sectionId: ID,
    segmentId: ID,
    patch: Partial<TranscriptSegment>,
    label: string,
  ) => void
  addComment: (meetingId: ID, sectionId: ID, segmentId: ID, text: string) => void
  removeComment: (meetingId: ID, sectionId: ID, segmentId: ID, commentId: ID) => void
}

const DataContext = createContext<DataContextValue | null>(null)

function loadInitial(): HistoryState {
  const stored = loadJSON<WorkspaceData>(STORAGE_KEYS.data)
  const valid =
    stored &&
    Array.isArray(stored.meetings) &&
    Array.isArray(stored.tasks) &&
    Array.isArray(stored.people) &&
    Array.isArray(stored.decisions) &&
    Array.isArray(stored.risks) &&
    Array.isArray(stored.events)
  const data = valid ? stored : buildSeedData()
  if (!valid) saveJSON(STORAGE_KEYS.data, data)
  return { past: [], present: data, future: [], lastLabel: "Initial state" }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)
  const stateRef = useRef(state)
  stateRef.current = state

  // Debounced write-through persistence.
  useEffect(() => {
    const t = window.setTimeout(() => saveJSON(STORAGE_KEYS.data, state.present), 250)
    return () => window.clearTimeout(t)
  }, [state.present])

  const apply = useCallback((label: string, updater: (d: WorkspaceData) => WorkspaceData) => {
    dispatch({ type: "apply", label, updater })
  }, [])

  const undo = useCallback((): string | null => {
    const { past, lastLabel } = stateRef.current
    if (past.length === 0) return null
    dispatch({ type: "undo" })
    return lastLabel
  }, [])

  const redo = useCallback((): string | null => {
    const { future } = stateRef.current
    const entry = future[0]
    if (!entry) return null
    dispatch({ type: "redo" })
    return entry.label
  }, [])

  const resetData = useCallback(() => {
    const fresh = buildSeedData()
    saveJSON(STORAGE_KEYS.data, fresh)
    dispatch({ type: "reset", data: fresh })
  }, [])

  const addItem = useCallback(
    <K extends Collection>(coll: K, item: ItemOf<K>, label: string) => {
      apply(label, (d) => ({ ...d, [coll]: [...d[coll], item] }))
    },
    [apply],
  )

  const updateItem = useCallback(
    <K extends Collection>(
      coll: K,
      id: ID,
      patch: Partial<ItemOf<K>> | ((item: ItemOf<K>) => ItemOf<K>),
      label: string,
    ) => {
      apply(label, (d) => ({
        ...d,
        [coll]: (d[coll] as ItemOf<K>[]).map((item) =>
          item.id === id
            ? typeof patch === "function"
              ? patch(item)
              : { ...item, ...patch }
            : item,
        ),
      }))
    },
    [apply],
  )

  const removeItem = useCallback(
    (coll: Collection, id: ID, label: string) => {
      apply(label, (d) => ({
        ...d,
        [coll]: (d[coll] as { id: ID }[]).filter((item) => item.id !== id) as never,
      }))
    },
    [apply],
  )

  const mapSegment = useCallback(
    (
      meeting: Meeting,
      sectionId: ID,
      segmentId: ID,
      fn: (seg: TranscriptSegment) => TranscriptSegment,
    ): Meeting => ({
      ...meeting,
      sections: meeting.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, segments: sec.segments.map((seg) => (seg.id === segmentId ? fn(seg) : seg)) }
          : sec,
      ),
    }),
    [],
  )

  const updateSegment = useCallback(
    (meetingId: ID, sectionId: ID, segmentId: ID, patch: Partial<TranscriptSegment>, label: string) => {
      updateItem("meetings", meetingId, (m) => mapSegment(m, sectionId, segmentId, (seg) => ({ ...seg, ...patch })), label)
    },
    [updateItem, mapSegment],
  )

  const addComment = useCallback(
    (meetingId: ID, sectionId: ID, segmentId: ID, text: string) => {
      const comment: SegmentComment = {
        id: uid("c"),
        authorId: SELF_ID,
        text,
        createdAt: new Date().toISOString(),
      }
      updateItem(
        "meetings",
        meetingId,
        (m) => mapSegment(m, sectionId, segmentId, (seg) => ({ ...seg, comments: [...seg.comments, comment] })),
        "Add comment",
      )
    },
    [updateItem, mapSegment],
  )

  const removeComment = useCallback(
    (meetingId: ID, sectionId: ID, segmentId: ID, commentId: ID) => {
      updateItem(
        "meetings",
        meetingId,
        (m) =>
          mapSegment(m, sectionId, segmentId, (seg) => ({
            ...seg,
            comments: seg.comments.filter((c) => c.id !== commentId),
          })),
        "Delete comment",
      )
    },
    [updateItem, mapSegment],
  )

  const peopleById = useMemo(
    () => new Map(state.present.people.map((p) => [p.id, p])),
    [state.present.people],
  )

  const self = peopleById.get(SELF_ID) ?? state.present.people[0]!

  const value = useMemo<DataContextValue>(
    () => ({
      data: state.present,
      peopleById,
      self,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      undoLabel: state.past.length > 0 ? state.lastLabel : null,
      redoLabel: state.future[0]?.label ?? null,
      apply,
      undo,
      redo,
      resetData,
      addItem,
      updateItem,
      removeItem,
      updateSegment,
      addComment,
      removeComment,
    }),
    [state, peopleById, self, apply, undo, redo, resetData, addItem, updateItem, removeItem, updateSegment, addComment, removeComment],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error("useData must be used within DataProvider")
  return ctx
}
