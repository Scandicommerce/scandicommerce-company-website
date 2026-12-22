/**
 * Tags as Sanity stores them. Posts and case studies use `{ label, isPrimary }`
 * objects; older case-study documents still hold plain strings until an editor
 * re-saves them, so both shapes are read.
 */
export type RawTag = string | { label?: string | null; isPrimary?: boolean | null } | null | undefined

/** Tag labels, primary tags first, trimmed and without duplicates. */
export function tagLabels(tags?: RawTag[] | null): string[] {
  if (!Array.isArray(tags)) return []
  const entries = tags
    .map((t) => (typeof t === 'string' ? { label: t, primary: false } : { label: t?.label ?? '', primary: Boolean(t?.isPrimary) }))
    .map((t) => ({ ...t, label: t.label.trim() }))
    .filter((t) => t.label)
  const ordered = [...entries.filter((t) => t.primary), ...entries.filter((t) => !t.primary)]
  const seen = new Set<string>()
  return ordered
    .map((t) => t.label)
    .filter((label) => {
      const key = label.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

/** True for the tag that only says "this is a case" (Case study, Case-studie, Kundecase). */
export function isCaseMarkerTag(label: string): boolean {
  return /^(case|kundecase)/i.test(label.trim())
}
