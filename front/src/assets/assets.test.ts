/**
 * Contract tests for the image assets.
 *
 * The art is dropped in after the code ships, so the things that can go wrong
 * here are a path no file will ever match, an id the board cannot resolve, and a
 * clip mode nobody renders. These tests pin those, not the pixels.
 */
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import test from "node:test";

import {
  BOARD_BACKGROUND,
  BOARD_SKIN,
  BOARD_SKINS,
  PIECE_SKINS,
  assetUrl,
  pieceArt,
  resolveBoardSkin,
} from "./index.ts";

/** A path under `front/public/`, which Vite copies verbatim. */
function publicPath(path: string): string {
  return new URL(`../../public/${path}`, import.meta.url).pathname;
}

// The default BOARD_SKIN is normally one of BOARD_SKINS, so dedupe: the same
// file listed twice is not "two arts sharing one file".
const SLOTS = [
  ...new Set([
    BOARD_BACKGROUND,
    ...(BOARD_SKIN === null ? [] : [BOARD_SKIN]),
    ...Object.values(BOARD_SKINS),
    ...Object.values(PIECE_SKINS).map((art) => art.src),
  ]),
];

test("board skin is null or a plain relative image path", () => {
  assert.ok(
    BOARD_SKIN === null ||
      (typeof BOARD_SKIN === "string" &&
        /^[a-z0-9][a-z0-9_./-]*\.(webp|png|svg|avif)$/.test(BOARD_SKIN) &&
        !BOARD_SKIN.startsWith("/") &&
        !BOARD_SKIN.includes("..")),
    "BOARD_SKIN must be null (code-drawn board) or a path under public/",
  );
});

test("board ids are wire-safe and every one resolves to its own face", () => {
  const ids = Object.keys(BOARD_SKINS);
  assert.ok(ids.length > 0, "at least one board face is needed for the picker");
  for (const id of ids) {
    assert.match(id, /^[a-z0-9_-]{1,32}$/, `${id} would be rejected by the host`);
    assert.equal(resolveBoardSkin(id), BOARD_SKINS[id]);
    assert.equal(resolveBoardSkin(` ${id.toUpperCase()} `), BOARD_SKINS[id]);
  }
  // Absent, unknown and malformed ids fall back to the default skin.
  for (const unknown of [undefined, null, "", "   ", "no-such-board", "../etc/passwd"]) {
    assert.equal(resolveBoardSkin(unknown as string | null | undefined), BOARD_SKIN);
  }
});

test("art ids are wire-safe: lowercase, no path, no scheme", () => {
  const ids = Object.keys(PIECE_SKINS);
  assert.ok(ids.length > 0, "at least one art is needed to try the mechanism");

  for (const id of ids) {
    assert.match(id, /^[a-z0-9_-]{1,32}$/, `${id} would be rejected by the server`);
  }
});

test("art paths are plain, unique, relative image paths", () => {
  assert.equal(new Set(SLOTS).size, SLOTS.length, "two arts share one file");

  for (const path of SLOTS) {
    assert.match(
      path,
      /^[a-z0-9][a-z0-9_./-]*\.(webp|png|svg|avif)$/,
      `${path} is not a plain relative image path`,
    );
    assert.ok(!path.startsWith("/"), `${path} must be relative to public/`);
    assert.ok(!path.includes(".."), `${path} must not escape public/`);
  }
});

test("every clip mode is one the renderer draws", () => {
  for (const [id, art] of Object.entries(PIECE_SKINS)) {
    assert.ok(
      art.clip === undefined || art.clip === "circle",
      `${id} asks for an unknown clip mode`,
    );
  }
});

test("an art id resolves to its declaration, and anything else to nothing", () => {
  const [id, art] = Object.entries(PIECE_SKINS)[0];

  assert.deepEqual(pieceArt(id), art);
  assert.deepEqual(pieceArt(` ${id.toUpperCase()} `), art);

  for (const unknown of [undefined, null, "", "   ", "no-such-art", "../etc/passwd"]) {
    assert.equal(pieceArt(unknown as string | null | undefined), null);
  }
});

test("assetUrl joins the path onto the Vite base URL", () => {
  assert.equal(assetUrl("media/background.png", "/"), "/media/background.png");
  assert.equal(
    assetUrl("media/background.png", "/game/"),
    "/game/media/background.png",
  );
});

test("art that is present is a readable, non-empty file", () => {
  // Absent art is the documented, supported state: the board draws its disc.
  for (const path of SLOTS) {
    const file = publicPath(path);
    if (!existsSync(file)) continue;
    assert.ok(statSync(file).size > 0, `front/public/${path} is empty`);
  }
});
