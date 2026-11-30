/**
 * The board's image slots.
 *
 * Every look the game draws from a file is listed here and nowhere else: drop
 * the file at that path and the board picks it up. No component changes, no
 * rebuild flags — only the bundle that already contains `public/`.
 *
 * Missing art is not an error. A piece falls back to the glass disc the board
 * has always drawn, and a missing backdrop just leaves the flat page colour, so
 * the game is never broken by a file that has not been made yet.
 */

/**
 * One image per colour seat: `0` red, `1` blue, `2` green, `3` yellow — the
 * same order as `COLOR_BY_SEAT` in `GameBoard` and `playerColors` in
 * `utils/colors.ts`.
 */
export const PIECE_ART: Partial<Record<number, string>> = {
  0: "media/pieces/red.webp",
  1: "media/pieces/blue.webp",
  2: "media/pieces/green.webp",
  3: "media/pieces/yellow.webp",
};

/** Optional backdrop for the game screen, behind the board and the panels. */
export const BOARD_BACKGROUND = "media/background.webp";

/**
 * Absolute URL of a bundled file.
 *
 * `public/` is copied verbatim, so the path is joined to the Vite base URL
 * instead of being assumed absolute: the game is embedded in a WebView that may
 * serve it from a sub-path.
 *
 * The base is a parameter so the join can be tested without a browser.
 */
export function assetUrl(
  path: string,
  base: string = import.meta.env.BASE_URL,
): string {
  return `${base}${path}`;
}
