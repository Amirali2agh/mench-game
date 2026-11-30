/**
 * Contract tests for the image slots.
 *
 * The art is dropped in after the code ships, so the only thing that can go
 * wrong here is a path that no file will ever match. These tests pin the shape
 * of those paths and the URL join, not the pixels.
 */
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import test from "node:test";

import { BOARD_BACKGROUND, PIECE_ART, assetUrl } from "./index.ts";

/** Paths that live under `front/public/` and are copied verbatim. */
function publicPath(path: string): string {
  return new URL(`../../public/${path}`, import.meta.url).pathname;
}

/** Every declared slot that is a real path, backdrop first. */
const SLOTS: string[] = [BOARD_BACKGROUND, ...Object.values(PIECE_ART)].filter(
  (path): path is string => typeof path === "string",
);

test("there is one art slot per colour seat", () => {
  assert.deepEqual(Object.keys(PIECE_ART).sort(), ["0", "1", "2", "3"]);
  for (const path of Object.values(PIECE_ART)) {
    assert.ok(path, "every seat needs a path (the file itself may be missing)");
  }
});

test("art paths are plain, unique, relative paths under public/", () => {
  assert.equal(new Set(SLOTS).size, SLOTS.length, "two slots share one file");

  assert.ok(SLOTS.length >= 5, "the backdrop and four pieces are declared");

  for (const path of SLOTS) {
    assert.ok(path, "an empty path would resolve to the public root");
    assert.match(
      path,
      /^[a-z0-9][a-z0-9_./-]*\.(webp|png|svg|avif)$/,
      `${path} is not a plain relative image path`,
    );
    assert.ok(!path.startsWith("/"), `${path} must be relative to public/`);
    assert.ok(!path.includes(".."), `${path} must not escape public/`);
  }
});

test("assetUrl joins the path onto the Vite base URL", () => {
  assert.equal(assetUrl("media/pieces/red.webp", "/"), "/media/pieces/red.webp");
  assert.equal(
    assetUrl("media/pieces/red.webp", "/game/"),
    "/game/media/pieces/red.webp",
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
