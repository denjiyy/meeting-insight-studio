import type { Person } from "@/types"

/**
 * The demo team. Color slots map to the fixed categorical chart palette and
 * follow each person everywhere (avatars, charts, transcript tags).
 */
export const PEOPLE: Person[] = [
  { id: "p-alex", name: "Alex Morgan", role: "Product Lead", initials: "AM", colorSlot: 1, isSelf: true },
  { id: "p-ava", name: "Ava Chen", role: "Head of Product", initials: "AC", colorSlot: 2 },
  { id: "p-marcus", name: "Marcus Webb", role: "Engineering Lead", initials: "MW", colorSlot: 3 },
  { id: "p-priya", name: "Priya Sharma", role: "Design Lead", initials: "PS", colorSlot: 4 },
  { id: "p-tomi", name: "Tomi Okafor", role: "Data Scientist", initials: "TO", colorSlot: 5 },
  { id: "p-sofia", name: "Sofia Reyes", role: "Customer Success", initials: "SR", colorSlot: 6 },
  { id: "p-daniel", name: "Daniel Kim", role: "Frontend Engineer", initials: "DK", colorSlot: 7 },
  { id: "p-lena", name: "Lena Vogel", role: "Growth Marketing", initials: "LV", colorSlot: 8 },
]

export const SELF_ID = "p-alex"

export function firstName(p: Person): string {
  return p.name.split(" ")[0] ?? p.name
}
