/**
 * Piece skins: the art layer of the board.
 *
 * A skin is a *look*, never a rule. The server stores its id in the player
 * profile (`player:{id}:meta.skin`) and echoes it in every `sync_state`, so both
 * clients draw the same token; the id is allow-listed on the wire
 * (`^[a-z0-9_-]{1,32}$`) and resolved here against `SKINS`, which is why a
 * client can never point the board at an arbitrary URL.
 *
 * The motion layer is out of scope: `PieceToken` only replaces the *inside* of
 * the piece box. `transform`, the hop/flight, the transit stand-in, stacking and
 * the accessible label all stay where they were.
 */

/** How the art is painted. */
export type TokenTint =
  /** A silhouette, filled with the seat colour (see `PieceToken`). */
  | "seat"
  /** Art delivered in its own colours, drawn as-is. */
  | "original";

export interface TokenArt {
  /** Path under `front/public/`, e.g. `skins/token-classic.svg`. */
  src: string;
  tint: TokenTint;
}

export interface Skin {
  /** Stable ASCII id; this is the value that travels on the wire. */
  id: string;
  /** Persian label for the picker. */
  label: string;
  token: TokenArt;
}

/** The look a player gets when nothing else is known. */
export const DEFAULT_SKIN_ID = "classic";

/**
 * Every skin the client knows. Ids must match `SKIN_ID_PATTERN` in
 * `app/utils/identifiers.py`; `skins.test.ts` holds both ends to it.
 */
export const SKINS: readonly Skin[] = [
  {
    id: "classic",
    label: "کلاسیک",
    token: { src: "skins/token-classic.svg", tint: "seat" },
  },
  {
    id: "crown",
    label: "تاج‌دار",
    token: { src: "skins/token-crown.svg", tint: "seat" },
  },
  {
    id: "chess",
    label: "شطرنجی",
    token: { src: "skins/token-chess.svg", tint: "original" },
  },
];

const SKINS_BY_ID = new Map(SKINS.map((skin) => [skin.id, skin]));

export const DEFAULT_SKIN: Skin =
  SKINS_BY_ID.get(DEFAULT_SKIN_ID) ?? SKINS[0];

/**
 * Resolve a wire id to a skin.
 *
 * Anything unknown — a missing field, an id from a newer build, a hostile
 * string — degrades to the default look instead of raising, so a stale client
 * and a newer server can never break each other's board.
 */
export function resolveSkin(id?: string | null): Skin {
  if (typeof id !== "string") return DEFAULT_SKIN;
  return SKINS_BY_ID.get(id.trim().toLowerCase()) ?? DEFAULT_SKIN;
}

/**
 * Absolute URL of a bundled art file.
 *
 * `public/` files are copied verbatim, so the path has to be built from
 * `BASE_URL` rather than assumed to start at `/`: the game is embedded in a
 * WebView that may serve it from a sub-path.
 */
export function skinAssetUrl(src: string): string {
  return `${import.meta.env.BASE_URL}${src}`;
}

/** localStorage key for the look the player picked on this device. */
export const SKIN_STORAGE_KEY = "mench:skin";

/** The slice of `Storage` this module needs; injectable so tests need no DOM. */
export interface SkinStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): SkinStorage | null {
  try {
    // Touching `localStorage` throws in some sandboxed WebViews.
    return typeof globalThis.localStorage === "undefined"
      ? null
      : globalThis.localStorage;
  } catch {
    return null;
  }
}

/**
 * The locally remembered skin, or `""` when there is no usable preference.
 *
 * `""` is meaningful: it lets the server-assigned look win (Porteghal may open a
 * room with a skin already, and a device that never chose one must not override
 * it with the default).
 */
export function readStoredSkin(
  source: SkinStorage | null = defaultStorage(),
): string {
  if (!source) return "";
  try {
    const raw = source.getItem(SKIN_STORAGE_KEY);
    return typeof raw === "string" && SKINS_BY_ID.has(raw) ? raw : "";
  } catch {
    return "";
  }
}

/** Remember a choice on this device; storage failures are not fatal. */
export function storeSkin(
  id: string,
  target: SkinStorage | null = defaultStorage(),
): void {
  if (!target) return;
  try {
    target.setItem(SKIN_STORAGE_KEY, resolveSkin(id).id);
  } catch {
    // A full or read-only store only costs the preference, never the game.
  }
}

/**
 * Game-wide art that is not per player.
 *
 * `background` is the optional page backdrop behind the board, the panels and
 * the chat. It is **off by default**: the flat page colour is still the design,
 * and the artwork (plus the question of whether it belongs on the page or on the
 * board face) is a separate decision. `scrim` is the wash of the page colour
 * painted over the image so the light panels stay readable.
 */
export interface GameTheme {
  background?: {
    /** Path under `front/public/`, e.g. `skins/background.webp`. */
    src: string;
    /** 0..1; defaults to 0.82. */
    scrim?: number;
  };
}

export const GAME_THEME: GameTheme = {};
