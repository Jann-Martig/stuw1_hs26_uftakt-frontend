import { HERO_MAX_WIDTH, HERO_TARGET_WIDTH } from '~/config/posters'

/** All variants as [width, url], ascending. Empty when the row has none. */
export function posterVariants(event: any): Array<readonly [number, string]> {
  const variants = event?.image_variants ?? {}
  return Object.entries(variants)
    .map(([w, url]) => [Number(w), url as string] as const)
    .filter(([w, url]) => Number.isFinite(w) && w > 0 && !!url)
    .sort((a, b) => a[0] - b[0])
}

/** The smallest variant that exists (or image_url). Never upgrades. Canvas tiles. */
export function posterLowest(event: any): string {
  return posterVariants(event)[0]?.[1] ?? event?.image_url ?? ''
}

/**
 * The focused hero's variant: the sharpest sensible one, never the original.
 *
 *  - anything above HERO_MAX_WIDTH is dropped (originals)
 *  - the largest remaining variant is dropped as well (that is the "full res" one)
 *  - among the rest: the smallest width >= target, else the widest that is left
 *  - only when exactly two variants exist is the larger one used, because there is
 *    no middle to fall back to
 */
/**
 * The focused hero's variant: the sharpest sensible one, never the original.
 *
 *  - anything above HERO_MAX_WIDTH is dropped (originals)
 *  - among the rest: the smallest width >= target, else the widest that is left
 */
export function posterHero(
  event: any,
  target: number = HERO_TARGET_WIDTH,
  max: number = HERO_MAX_WIDTH,
): string {
  const all = posterVariants(event)
  if (!all.length) return event?.image_url ?? ''

  const capped = all.filter(([w]) => w <= max)
  const allowed = capped.length ? capped : all
  const hit = allowed.find(([w]) => w >= target) ?? allowed[allowed.length - 1]
  return hit[1]
}