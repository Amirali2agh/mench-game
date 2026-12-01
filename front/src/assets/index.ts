/**
 * The board's image assets.
 *
 * Two kinds of file, both plain images:
 *
 * - **piece arts**, one image per skin, owned by a player. The id lives in the
 *   player profile (`player:{id}:meta.skin`) and travels in `sync_state`, so a
 *   player with an art plays with it and everyone at the table sees it — the
 *   rest keep the factory pieces the board draws itself;
 * - **the backdrop**, one image for the game screen.
 *
 * Everything is declared here and nowhere else: drop the file at the path and
 * the board picks it up. The format is PNG because that is what an image model
 * hands back with a real alpha channel — the file is used exactly as generated,
 * with no crop, no resize and no re-encode.
 *
 * Missing art is not an error — a player without an art (or with one whose file
 * has not been added yet) is drawn as the factory glass disc, and a missing
 * backdrop leaves the flat page colour.
 */

/**
 * Piece arts by id.
 *
 * The ids are the values a profile may carry: lowercase ASCII, no path and no
 * scheme, because the backend only ever hands back an id and the board resolves
 * it here. Add one line per art and drop the file next to the others.
 */
export const PIECE_SKINS: Record<string, string> = {
  neon: "media/pieces/neon.png",
  gold: "media/pieces/gold.png",
  candy: "media/pieces/candy.png",
};

/** Optional backdrop for the game screen, behind the board and the panels. */
export const BOARD_BACKGROUND = "media/background.png";

/**
 * Image of an art id, or `null` when the player has none.
 *
 * A malformed id, an art from a newer build, or no id at all resolves to
 * `null`, which the board renders as its factory pieces instead of failing.
 */
export function pieceSkinSrc(id?: string | null): string | null {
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
