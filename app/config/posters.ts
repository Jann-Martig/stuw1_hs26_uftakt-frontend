/**
 * How posters are loaded.
 *  'staged' – lowest variant for every tile, then a sharper one near the viewport.
 *  'lowest' – lowest variant only, forever. Use while testing.
 */
export const POSTER_MODE: 'staged' | 'lowest' = 'lowest'