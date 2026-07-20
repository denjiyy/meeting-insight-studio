import { useEffect, useMemo, useState } from "react"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table"
import { motion } from "framer-motion"
import { ArrowDown, ArrowUp, ArrowUpDown, AudioLines, Plus, Scale, Search } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { PageHeader } from "@/components/layout/page-header"
import { DecisionStatusBadge, ImpactDot } from "@/components/shared/badges"
import { EmptyState } from "@/components/shared/empty-state"
import { PageTransition } from "@/components/shared/page-transition"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useSettings } from "@/store/settings-context"
import { IMPACT_LEVELS, type Decision, type DecisionStatus } from "@/types"
import { DecisionSheet } from "./decision-sheet"

const columnHelper = createColumnHelper<Decision>()

export function DecisionsPage() {
  const { data, peopleById } = useData()
  const { t } = useSettings()
  const [searchParams, setSearchParams] = useSearchParams()

  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }])
  const [globalFilter, setGlobalFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<DecisionStatus | "all">("all")
  const [sheetTarget, setSheetTarget] = useState<string | null>(null)

  // Deep link ?decision=<id>
  const linked = searchParams.get("decision")
  useEffect(() => {
    if (linked && data.decisions.some((d) => d.id === linked)) {
      setSheetTarget(linked)
      setSearchParams({}, { replace: true })
    }
  }, [linked, data.decisions, setSearchParams])

  const rows = useMemo(
    () => (statusFilter === "all" ? data.decisions : data.decisions.filter((d) => d.status === statusFilter)),
    [data.decisions, statusFilter],
  )

  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        header: "Decision",
        cell: (info) => (
          <div className="min-w-0 max-w-md">
            <p className="truncate text-[13px] font-medium">{info.getValue()}</p>
            <p className="truncate text-xs text-muted-foreground">{info.row.original.detail}</p>
          </div>
        ),
      }),
      columnHelper.accessor("meetingId", {
        header: "Meeting",
        enableSorting: false,
        cell: (info) => {
          const meeting = data.meetings.find((m) => m.id === info.getValue())
          if (!meeting) return <span className="text-xs text-muted-foreground/60">—</span>
          return (
            <Link
              to={`/app/meetings/${meeting.id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex max-w-44 items-center gap-1 truncate rounded-md bg-secondary/70 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <AudioLines className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{meeting.title}</span>
            </Link>
          )
        },
      }),
      columnHelper.accessor("ownerId", {
        header: "Owner",
        cell: (info) => {
          const person = peopleById.get(info.getValue())
          return person ? (
            <span className="flex items-center gap-1.5 text-xs">
              <UserAvatar person={person} size="xs" />
              <span className="hidden xl:inline">{person.name.split(" ")[0]}</span>
            </span>
          ) : null
        },
      }),
      columnHelper.accessor("date", {
        header: "Date",
        cell: (info) => <span className="text-xs text-muted-foreground">{formatDay(info.getValue())}</span>,
      }),
      columnHelper.accessor("impact", {
        header: "Impact",
        sortingFn: (a, b) =>
          IMPACT_LEVELS.indexOf(b.original.impact) - IMPACT_LEVELS.indexOf(a.original.impact),
        cell: (info) => <ImpactDot impact={info.getValue()} />,
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => <DecisionStatusBadge status={info.getValue()} />,
      }),
    ],
    [data.meetings, peopleById],
  )

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const q = filterValue.toLowerCase()
      const d = row.original
      const owner = peopleById.get(d.ownerId)?.name ?? ""
      return `${d.title} ${d.detail} ${owner}`.toLowerCase().includes(q)
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const visibleRows = table.getRowModel().rows

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHeader
          title={t("nav.decisions")}
          description={t("pageDesc.decisions")}
          actions={
            <Button onClick={() => setSheetTarget("new")} className="glow-primary">
              <Plus className="size-4" /> Log decision
            </Button>
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search decisions…"
              className="h-8 pl-8"
              aria-label="Search decisions"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as DecisionStatus | "all")}>
            <TabsList className="h-8">
              <TabsTrigger value="all" className="text-xs">
                All
              </TabsTrigger>
              <TabsTrigger value="adopted" className="text-xs">
                Adopted
              </TabsTrigger>
              <TabsTrigger value="pending" className="text-xs">
                Pending
              </TabsTrigger>
              <TabsTrigger value="revisited" className="text-xs">
                Revisited
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">
            {visibleRows.length} of {data.decisions.length}
          </span>
        </div>

        {visibleRows.length === 0 ? (
          <EmptyState
            icon={Scale}
            title="No decisions found"
            description="Adjust the search or log the next call the team makes."
            actionLabel="Log decision"
            onAction={() => setSheetTarget("new")}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border/70 bg-card card-float">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map((header) => {
                      const sorted = header.column.getIsSorted()
                      const canSort = header.column.getCanSort()
                      return (
                        <TableHead key={header.id} className="text-xs">
                          {canSort ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className={cn(
                                "inline-flex items-center gap-1 font-medium transition-colors hover:text-foreground",
                                sorted && "text-foreground",
                              )}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {sorted === "asc" ? (
                                <ArrowUp className="size-3" />
                              ) : sorted === "desc" ? (
                                <ArrowDown className="size-3" />
                              ) : (
                                <ArrowUpDown className="size-3 opacity-40" />
                              )}
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {visibleRows.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.025, 0.3), duration: 0.25 }}
                    onClick={() => setSheetTarget(row.original.id)}
                    className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-accent/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-2.5">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <DecisionSheet target={sheetTarget} onClose={() => setSheetTarget(null)} />
    </PageTransition>
  )
}
