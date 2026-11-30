/**
 * Contract tests for the image assets.
 *
 * The art is dropped in after the code ships, so the only things that can go
 * wrong here are a path no file will ever match and an id the board cannot
 * resolve. These tests pin those, not the pixels.
 */
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import test from "node:test";

import {
  BOARD_BACKGROUND,
  PIECE_SKINS,
  assetUrl,
  pieceSkinSrc,
} from "./index.ts";

/** A path under `front/public/`, which Vite copies verbatim. */
function publicPath(path: string): string {
  return new URL(`../../public/${path}`, import.meta.url).pathname;
}

const SLOTS = [BOARD_BACKGROUND, ...Object.values(PIECE_SKINS)];

test("art ids are wire-safe: lowercase, no path, no scheme", () => {
  const ids = Object.keys(PIECE_SKINS);
  assert.ok(ids.length > 0, "at least one art id is needed to try the mechanism");

  for (const id of ids) {
    assert.match(id, /^[a-z0-9_-]{1,32}$/, `${id} would be rejected by the server`);
  }
});

test("art paths are plain, unique, relative image paths", () => {
  assert.equal(new Set(SLOTS).size, SLOTS.length, "two art ids share one file");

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

test("an art id resolves to its file, and anything else to the factory", () => {
  const [id, path] = Object.entries(PIECE_SKINS)[0];

  assert.equal(pieceSkinSrc(id), path);
  assert.equal(pieceSkinSrc(` ${id.toUpperCase()} `), path);

  for (const unknown of [undefined, null, "", "   ", "no-such-art", "../etc/passwd"]) {
    assert.equal(pieceSkinSrc(unknown as string | null | undefined), null);
  }
});

test("assetUrl joins the path onto the Vite base URL", () => {
  assert.equal(assetUrl("media/background.webp", "/"), "/media/background.webp");
  assert.equal(
    assetUrl("media/background.webp", "/game/"),
    "/game/media/background.webp",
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
