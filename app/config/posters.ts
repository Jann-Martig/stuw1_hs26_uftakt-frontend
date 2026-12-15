/** Width the focused hero aims for. */
export const HERO_TARGET_WIDTH = 800

/** Hard ceiling. Anything above this is treated as the original and never requested. */
export const HERO_MAX_WIDTH = 1100

/**
 * false: the hero also stays on the lowest variant (kill switch / testing).
 * The canvas always uses the lowest variant – there is no mode for that.
 */
export const HERO_UPGRADE = true
