/** All variants as [width, url], ascending. Empty when the row has none. */
export function posterVariants(event: any): Array<readonly [number, string]> {
  const variants = event?.image_variants ?? {}
  return Object.entries(variants)
    .map(([w, url]) => [Number(w), url as string] as const)
    .filter(([w, url]) => Number.isFinite(w) && w > 0 && !!url)
    .sort((a, b) => a[0] - b[0])
}

/**
 * Resolves a pre-generated variant width to its URL.
 * Falls back to the smallest variant >= width, else the largest one, else image_url.
 */
export function posterUrl(event: any, width: number): string {
  const entries = posterVariants(event)
  if (!entries.length) return event?.image_url ?? ''
  const hit = entries.find(([w]) => w >= width) ?? entries[entries.length - 1]
  return hit[1]
}

/** The smallest variant that exists (or image_url). Never upgrades. */
export function posterLowest(event: any): string {
  return posterVariants(event)[0]?.[1] ?? event?.image_url ?? ''
}