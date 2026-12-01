/**
 * The board's image assets.
 *
 * Two kinds of file, both plain images:
 *
 * - **piece arts**, one image per skin. An art can be owned by a player (its id
 *   lives in the profile and travels in `sync_state`, so the opponent draws the
 *   same pieces) or handed out by the game as a default for a mode;
 * - **the backdrop**, one image for the game screen.
 *
 * Everything is declared here and nowhere else: drop the file at the path and
 * the board picks it up. Files are used exactly as delivered — no crop, no
 * resize, no re-encode — which is why an art can declare that its corners should
 * be clipped in CSS instead (`clip: "circle"`): that is how a round token drawn
 * on a square, opaque background becomes a disc without anyone editing the file.
 *
 * Missing art is not an error — a piece without an art, or with one whose file
 * has not been added yet, is drawn as the factory glass disc, and a missing
 * backdrop leaves the flat page colour.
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

/**
 * The art a two-player match gives a seat that has none of its own.
 *
 * A two-seat game is the mode this board is played most, and a bare disc next to
 * a drawn one looks unfinished. A profile art still wins, so a player who owns
 * something keeps it.
 */
export const TWO_PLAYER_SKIN = "classic";

/** Optional backdrop for the game screen, behind the board and the panels. */
export const BOARD_BACKGROUND = "media/background.png";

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
