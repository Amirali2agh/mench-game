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
  // Intake gallery (#126 user zip, Dec 2026): sticker-style tokens, all
  // opaque squares, so every one clips to a disc like `classic` does.
  "car-blue": { src: "media/pieces/car-blue.png", clip: "circle" },
  "car-teal": { src: "media/pieces/car-teal.png", clip: "circle" },
  "disc-blue": { src: "media/pieces/disc-blue.webp", clip: "circle" },
  "dragon-gold-black": {
    src: "media/pieces/dragon-gold-black.png",
    clip: "circle",
  },
  "dragon-gold-blue": {
    src: "media/pieces/dragon-gold-blue.png",
    clip: "circle",
  },
  "dragon-gold-green": {
    src: "media/pieces/dragon-gold-green.png",
    clip: "circle",
  },
  "dragon-gold-red": {
    src: "media/pieces/dragon-gold-red.png",
    clip: "circle",
  },
  "dragon-green-gold": {
    src: "media/pieces/dragon-green-gold.webp",
    clip: "circle",
  },
  "dragon-red-green": {
    src: "media/pieces/dragon-red-green.png",
    clip: "circle",
  },
  "flag-argentina": { src: "media/pieces/flag-argentina.png", clip: "circle" },
  "flag-iran": { src: "media/pieces/flag-iran.png", clip: "circle" },
  "flag-portugal": { src: "media/pieces/flag-portugal.png", clip: "circle" },
  "flag-russia": { src: "media/pieces/flag-russia.png", clip: "circle" },
  "flag-usa": { src: "media/pieces/flag-usa.png", clip: "circle" },
  "jaguar-blue": { src: "media/pieces/jaguar-blue.webp", clip: "circle" },
  "jaguar-green": { src: "media/pieces/jaguar-green.webp", clip: "circle" },
  "leopard-gold": { src: "media/pieces/leopard-gold.png", clip: "circle" },
  "leopard-white": { src: "media/pieces/leopard-white.png", clip: "circle" },
  "lion-blue": { src: "media/pieces/lion-blue.webp", clip: "circle" },
  "lion-green": { src: "media/pieces/lion-green.webp", clip: "circle" },
  "lion-red": { src: "media/pieces/lion-red.webp", clip: "circle" },
  "lion-yellow": { src: "media/pieces/lion-yellow.webp", clip: "circle" },
  "mandala-green": { src: "media/pieces/mandala-green.webp", clip: "circle" },
  "mandala-rangoli": {
    src: "media/pieces/mandala-rangoli.png",
    clip: "circle",
  },
  "mandala-red": { src: "media/pieces/mandala-red.png", clip: "circle" },
  "moon-red": { src: "media/pieces/moon-red.webp", clip: "circle" },
  "persian-green": { src: "media/pieces/persian-green.webp", clip: "circle" },
  "persian-red": { src: "media/pieces/persian-red.webp", clip: "circle" },
  "persian-yellow": {
    src: "media/pieces/persian-yellow.webp",
    clip: "circle",
  },
  "zombie-blue": { src: "media/pieces/zombie-blue.png", clip: "circle" },
  "zombie-gold": { src: "media/pieces/zombie-gold.png", clip: "circle" },
  "zombie-green": { src: "media/pieces/zombie-green.png", clip: "circle" },
  "zombie-lime": { src: "media/pieces/zombie-lime.png", clip: "circle" },
  "zombie-red": { src: "media/pieces/zombie-red.png", clip: "circle" },
};

/** Optional backdrop for the game screen, behind the board and the panels. */
export const BOARD_BACKGROUND = "media/background.png";

/**
 * Board faces the host app may pick by id (`?board=<id>`), each drawn as the
 * face of the 11x11 grid. Every face must tile the board edge-to-edge on the
 * exact engine geometry (rows 0-10 top to bottom, cols 0-10 left to right; see
 * `boardCoordinates.ts`) — see `media/boards/README.md` for the intake checklist.
 */
export const BOARD_SKINS: Record<string, string> = {
  "circuit-amber": "media/boards/circuit-amber.webp",
  "circuit-jade": "media/boards/circuit-jade.webp",
  stadium: "media/boards/stadium.webp",
  arcana: "media/boards/arcana.webp",
  garden: "media/boards/garden.webp",
  cosmos: "media/boards/cosmos.webp",
  gears: "media/boards/gears.webp",
};

/**
 * Board skin: the face drawn on the 11x11 grid, or `null` for the code-drawn
 * board. `null` is the safety valve that restores the legacy board unchanged.
 *
 * When set, the grid draws no cell visuals itself; it is painted onto the inner
 * grid box, not the padded outer panel, so art cells and logical cells
 * coincide. Track pieces are 0.8 cells wide and yard pieces ~1.5: every track
 * cell needs a drawn ring the piece fits inside, and every yard needs its slot
 * circles at the slot centres the engine uses.
 */
export const BOARD_SKIN: string | null = "media/boards/gears.webp";

/**
 * Resolve a board id from the host app to a face path.
 *
 * An empty or unknown id — a newer build's face, a typo, a malformed value —
 * falls back to the default `BOARD_SKIN`; `null` only when the default itself
 * is `null` (code-drawn board). The host may only send an id, never a URL.
 */
export function resolveBoardSkin(id?: string | null): string | null {
  if (typeof id !== "string") return BOARD_SKIN;
  const key = id.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(BOARD_SKINS, key)
    ? BOARD_SKINS[key]
    : BOARD_SKIN;
}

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
