let counter = 0

/** Compact unique id — stable enough for a local-only demo. */
export function uid(prefix = "id"): string {
  counter = (counter + 1) % 1296
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`
}
