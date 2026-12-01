# Art brief: piece tokens and the game backdrop

Everything here is for an image generator (or an illustrator). The board takes
plain image files; this brief is what to ask for so the files drop straight in
without a second round of resizing.

The code that consumes them is `front/src/assets/index.ts`, and the paths are
documented in `front/public/media/README.md`.

---

## 1. Sizes, format, weight

| Asset | Generate at | Deliver at | Format | Transparency |
|---|---|---|---|---|
| Piece token | 1024×1024 | **the file exactly as generated** | PNG-24 with alpha | **yes, required** |
| Backdrop | 1024×1536 portrait | **the file exactly as generated** | PNG (or JPEG if the tool only does that) | no |

Nothing in this pipeline is post-processed: no crop, no resize, no background
removal, no re-encode. The brief asks the model for a picture that is already in
the final shape so the file can be dropped in untouched. That is why the target
is a square token that fills its frame and a portrait backdrop.

Why these numbers:

- A piece is drawn inside a box of `0.8 × cell` (`GameBoard`, `PieceToken`). On a
  480 px board a cell is ~40 px, so the piece is **~32 CSS px** — about 95 device
  pixels on a 3× phone. A 1024 px square is therefore plenty and, since nothing is
  resized, it is the number the model should produce.
- The piece box is square and the image is fitted with `object-contain`, so the
  **frame of the file is the visible frame** — any empty margin in the file makes
  the piece smaller on the board.
- The backdrop is painted with `background-size: cover`, so it is cropped at the
  edges. Keep the important content away from the borders and the centre calm
  (the board sits in the middle).
- Only one backdrop file is used (`front/public/media/background.png`). The
  WebView is portrait, so ask for a portrait (9:16) frame.

---

## 2. What the screen looks like around the art

- Page colour: cream `#F9F6F0`. The backdrop is washed with a **45 % cream
  scrim** (`pageBackgroundStyle`), so anything you generate comes out lighter and
  softer than the file.
- The board itself is an opaque card (`#FAF4E6`) with coloured yards: red
  `#F94144`, blue `#277DA1`, green `#43AA8B`, yellow `#F9C74F`.
- Player panels and the chat are white cards with soft shadows.
- A piece also appears on a **saturated yard** (its player's colour) and on a
  **cream cell**, so the token needs its own light rim to separate from both.

---

## 3. Piece token — prompt

One image per art id. The id is what a player profile carries (`gold`, `neon`,
…), so a whole set should share a framing and a rendering style.

### Template

> A single game token for a Persian Mensch / Ludo board: **{SHAPE}**, three-quarter
> view from above, perfectly centred, filling the frame edge to edge, isolated on
> a fully transparent background. Bold, thick, simple forms that stay readable at
> 32 pixels; one dominant colour with a thin light rim and one soft specular
> highlight. Clean flat vector illustration with subtle glossy shading, crisp
> silhouette, no base shadow, no ground, no text, no letters, no numbers, no
> logos, no second object, no frame, no border.

### Three ready presets (matching the sample ids in the code)

| id | `{SHAPE}` | Extra style words |
|---|---|---|
| `gold` | an ivory pawn with a rounded head and a wide stepped base | antique gold rim, warm ivory body, soft metallic sheen, jewellery-like |
| `neon` | a faceted crystal pawn with a bevel-cut head | glass, magenta-to-cyan rim light, dark translucent core, thin bright edge |
| `candy` | a plump rounded pawn with a swirled top | glossy candy glaze, pastel swirl, high-gloss highlight, playful |

### Negative prompt

```
text, typography, watermark, signature, numbers, letters, logo, shadow on the
ground, drop shadow, cast shadow, extra objects, multiple tokens, board, dice,
frame, border, background scenery, photo, 3d render, realistic skin, noise,
grain, blur, low contrast, asymmetric tilt, cropped edges
```

### Common failures to fix by re-rolling

| Symptom | Fix in the prompt |
|---|---|
| White box instead of transparency | add “isolated on a fully transparent background, alpha channel, no backdrop”; if the model cannot do alpha, generate on flat `#FF00FF` and cut it out afterwards |
| Token sits in a puddle of shadow | repeat “no shadow, no ground, floating object” and add it to the negative prompt |
| Token too small in the frame | “cropped to the token, full-bleed, no margin” |
| Two tokens appear | “one single object only” |
| Washed out at 32 px | “bold silhouette, thick forms, high contrast, no fine detail” |

---

## 4. Backdrop — prompt

> A calm, low-contrast backdrop for a Persian Mensch (Ludo) game screen. Soft
> cream and warm sand tones with a very subtle Persian tile and eslimi arabesque
> pattern that fades out toward the middle, a faint amber vignette at the corners,
> and generous empty space in the centre where the board will sit. Flat
> illustration with a light paper texture. Palette: cream #F9F6F0, sand #E8D3B0,
> muted amber #C17D3C, with only tiny hints of #F94144, #277DA1, #43AA8B and
> #F9C74F. No characters, no text, no board, no dice, no pieces, no logo, no
> frame, no strong shadows, no busy high-frequency detail.

Negative:

```
text, typography, watermark, signature, people, faces, hands, dice, board,
pieces, logo, border, frame, heavy dark areas, harsh contrast, neon colours,
photo, city, indoor room, depth of field, clutter in the centre
```

Two extra constraints that matter more than they look:

1. **Low contrast is the point.** The page is washed 45 % toward cream and must
   stay readable behind white cards; a dramatic, dark image becomes mud.
2. **The centre must be quiet.** A busy middle competes with 16 pieces and a
   coloured board, and the board hides it anyway.

---

## 5. Checklist before dropping a file in

- [ ] Piece: alpha channel present (open it on a checkered background).
- [ ] Piece: the object touches none of the frame edges and fills ~90–95 % of it
      (this is the only reason a piece can look small: the file is used as-is).
- [ ] Piece: readable when scaled down to 32 × 32 px (shrink it and look).
- [ ] Piece: no baked shadow, no text, no watermark.
- [ ] Backdrop: no text, no board, no pieces; the middle is calm.
- [ ] Backdrop: still readable when 45 % cream is painted over it.
- [ ] The file was not resized, cropped or re-encoded: it is the model's output.
- [ ] Files are named for their id and recorded in a licence note if they are not
      original work (see `front/public/media/README.md`).

## 6. Where the files go

```
front/public/media/background.png        → the game screen backdrop
front/public/media/pieces/<art-id>.png   → one file per art in PIECE_SKINS
front/src/assets/index.ts                → add one line per new art id
```

After replacing a file, a browser or WebView may keep the old one cached; a hard
reload (or a version suffix on the path in `index.ts`) is enough.
