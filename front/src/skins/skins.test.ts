/**
 * Contract tests for the skin registry.
 *
 * The registry is a small file with two hard invariants that the rest of the
 * app relies on: an id that travels over the wire must match the backend's
 * allowlist, and every skin must point at art that actually ships. Both are
 * checked against the real files, not against a copy of them.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  DEFAULT_SKIN,
  DEFAULT_SKIN_ID,
  SKINS,
  SKIN_STORAGE_KEY,
  readStoredSkin,
  resolveSkin,
  storeSkin,
  type SkinStorage,
} from "./index.ts";

const FRONT_ROOT = new URL("../../", import.meta.url).pathname;
const BACKEND_IDENTIFIERS = new URL(
  "../../../app/utils/identifiers.py",
  import.meta.url,
).pathname;

/** The backend's `SKIN_ID_PATTERN`, read from the source of truth. */
function backendSkinPattern(): RegExp {
  const source = readFileSync(BACKEND_IDENTIFIERS, "utf8");
  const pattern = /^SKIN_ID_PATTERN = r"(.+)"$/m.exec(source)?.[1];
  assert.ok(pattern, "app/utils/identifiers.py should define SKIN_ID_PATTERN");
  // The Python literal is written for `re.fullmatch`, which JS spells with
  // anchors around the same expression.
  return new RegExp(`^(?:${pattern})$`);
}

function fakeStorage(initial: Record<string, string> = {}): SkinStorage {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

test("every skin id satisfies the backend allowlist", () => {
  const pattern = backendSkinPattern();

  for (const skin of SKINS) {
    assert.match(
      skin.id,
      pattern,
      `skin id ${JSON.stringify(skin.id)} would be dropped by the server`,
    );
  }
});

test("skin ids are unique", () => {
  const ids = SKINS.map((skin) => skin.id);

  assert.equal(new Set(ids).size, ids.length, `duplicate id in ${ids.join(", ")}`);
});

test("there is a default skin and it is part of the registry", () => {
  assert.ok(SKINS.length >= 2, "at least two looks are needed for a picker");
  assert.ok(SKINS.includes(DEFAULT_SKIN));
  assert.equal(DEFAULT_SKIN.id, DEFAULT_SKIN_ID);
});

test("every skin has a label and a supported tint", () => {
  for (const skin of SKINS) {
    assert.ok(skin.label.trim().length > 0, `${skin.id} has no label`);
    assert.ok(
      skin.token.tint === "seat" || skin.token.tint === "original",
      `${skin.id} has an unknown tint`,
    );
  }
});

test("every skin points at art that ships with the frontend", () => {
  for (const skin of SKINS) {
    const path = new URL(`../../public/${skin.token.src}`, import.meta.url)
      .pathname;
    assert.ok(
      existsSync(path),
      `${skin.id} references front/public/${skin.token.src}, which is missing`,
    );
    assert.ok(path.startsWith(FRONT_ROOT), `${skin.id} escapes front/public`);
  }
});

test("resolveSkin falls back to the default for anything unknown", () => {
  for (const unknown of [undefined, null, "", "  ", "nope", "../etc/passwd", 42]) {
    assert.equal(
      resolveSkin(unknown as string | null | undefined).id,
      DEFAULT_SKIN_ID,
    );
  }
});

test("resolveSkin accepts a known id, tolerant of case and spaces", () => {
  const known = SKINS[SKINS.length - 1];

  assert.equal(resolveSkin(known.id).id, known.id);
  assert.equal(resolveSkin(`  ${known.id.toUpperCase()} `).id, known.id);
});

test("a device with no preference stores nothing", () => {
  assert.equal(readStoredSkin(fakeStorage()), "");
  assert.equal(
    readStoredSkin(fakeStorage({ [SKIN_STORAGE_KEY]: "unknown" })),
    "",
  );
});

test("a stored skin survives a round trip", () => {
  const storage = fakeStorage();

  storeSkin("crown", storage);

  assert.equal(storage.getItem(SKIN_STORAGE_KEY), "crown");
  assert.equal(readStoredSkin(storage), "crown");
});

test("storing an unknown skin falls back to the default id", () => {
  const storage = fakeStorage();

  storeSkin("not-a-skin", storage);

  assert.equal(readStoredSkin(storage), DEFAULT_SKIN_ID);
});

test("a storage that throws only costs the preference", () => {
  const broken: SkinStorage = {
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {
      throw new Error("denied");
    },
  };

  assert.equal(readStoredSkin(broken), "");
  assert.doesNotThrow(() => storeSkin("crown", broken));
  assert.equal(readStoredSkin(null), "");
  assert.doesNotThrow(() => storeSkin("crown", null));
});
