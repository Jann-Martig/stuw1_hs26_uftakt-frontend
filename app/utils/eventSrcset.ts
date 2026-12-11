export interface EventWithImages {
  title: string
  status?: string | null
  date?: string | null
  image_url?: string | null
  /** music_events.image_variants: { "400": url, "800": url, "2048": url } */
  image_variants?: Record<string, string> | null
  image_width?: number | null
  image_height?: number | null
}

/**
 * Builds a srcset from the pre-generated WebP variants, smallest first.
 * Returns '' when the event has no variants, so callers can fall back to :src alone.
 */
export const eventSrcset = (event: EventWithImages): string =>
  Object.entries(event.image_variants ?? {})
    .filter(([width, url]) => url && Number(width) > 0)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([width, url]) => `${url} ${width}w`)
    .join(', ')
