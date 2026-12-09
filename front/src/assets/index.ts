/**
 * The board's image assets.
 *
 * Three kinds of file, all plain images:
 *
 * - **piece arts**, one image per skin. An art is owned by a player: its id
 *   lives in the profile and travels in `sync_state`, so the opponent draws the
 *   same pieces. A seat with no art keeps the factory disc in its own colour;
 * - **the backdrop**, one image for the game screen;
 * - **the board skin**, one image drawn as the face of the 11x11 grid, or
 *   `null` for the code-drawn board (see `BOARD_SKIN`).
 *
 * Everything is declared here and nowhere else: drop the file at the path and
 * the board picks it up. Files are used exactly as delivered — no crop, no
 * resize, no re-encode — which is why an art can declare that its corners should
 * be clipped in CSS instead (`clip: "circle"`): that is how a round token drawn
 * on a square, opaque background becomes a disc without anyone editing the file.
 *
 * Missing art is not an error — a piece without an art, or with one whose file
 * has not been added yet, is drawn as the factory glass disc, a missing
 * backdrop leaves the flat page colour, and a `null` board skin keeps the
 * code-drawn board.
 */

export interface PieceArt {
  /** Path under `front/public/`. */
  src: string;
  /**
   * `circle` clips the file to a disc and hides the corners.
   *
   * For art that arrives as a round token on a solid square background (an
   * opaque PNG, no alpha), the corners would otherwise paint a black square
   * behind the piece. The game's pieces are round, so clipping is the honest
   * fix and it keeps the file untouched.
   */
  clip?: "circle";
}

/**
 * Piece arts by id.
 *
 * The ids are the values a profile may carry: lowercase ASCII, no path and no
 * scheme, because the backend only ever hands back an id and the board resolves
 * it here. Add one line per art and drop the file next to the others.
 */
export const PIECE_SKINS: Record<string, PieceArt> = {
  // The first art, uploaded in issue #97: a round token on a black square.
  classic: { src: "media/pieces/classic.png", clip: "circle" },
};

/** Optional backdrop for the game screen, behind the board and the panels. */
export const BOARD_BACKGROUND = "media/background.png";

/**
 * Board skin: one image drawn as the face of the 11x11 grid, or `null` for the
 * code-drawn board.
 *
 * When set, the grid draws no cell visuals itself — the art must tile the
 * board edge-to-edge on the exact 11x11 geometry the engine plays on (rows
 * 0-10 top to bottom, cols 0-10 left to right; see `boardCoordinates.ts`), and
 * it is painted onto the inner grid box, not the padded outer panel, so art
 * cells and logical cells coincide. Track pieces are 0.8 cells wide and yard
 * pieces ~1.5: every track cell needs a drawn ring the piece fits inside, and
 * every yard needs its slot circles at the slot centres the engine uses.
 * `null` restores the legacy code-drawn board with zero layout change.
 */
export const BOARD_SKIN: string | null = "media/board-traditional.png";

/**
 * Resolve an art id to its declaration, or `null` when nothing matches.
 *
 * A malformed id, an art from a newer build, or no id at all resolves to
 * `null`, which the board renders as its factory pieces instead of failing.
 */
export function pieceArt(id?: string | null): PieceArt | null {
  if (typeof id !== "string") return null;
  const key = id.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(PIECE_SKINS, key)
    ? PIECE_SKINS[key]
    : null;
}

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
