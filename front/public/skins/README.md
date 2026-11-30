# Piece and board art

Everything the board draws from a file lives here. The code side is
`front/src/skins/index.ts`; this folder is only the art.

## Licence

Every file in this folder was hand-authored for this repository and ships under
the same licence as the project (see `LICENSE` at the root). Do not drop a
downloaded asset in here without recording its source and licence below.

| File | Source | Licence |
|------|--------|---------|
| `token-classic.svg` | hand-authored for this repo | repo `LICENSE` |
| `token-crown.svg` | hand-authored for this repo | repo `LICENSE` |
| `token-chess.svg` | hand-authored for this repo | repo `LICENSE` |

## What a token asset has to be

- **Square, transparent, full-bleed.** The renderer sizes the art to fit the
  piece box (`cellPitch * 0.8`, roughly 30 CSS px on a phone). Padding baked
  into the file only makes the piece smaller; the box already leaves room for
  the movable ring.
- **256×256 is enough.** The piece is never drawn larger than ~60 device pixels.
- **Under 20 KB.** These files are fetched inside a mobile WebView.
- **A high-contrast silhouette.** It has to read on the cream board *and* on the
  saturated yard behind it, in one flat colour when `tint` is `seat`.
- **No text and no direction.** The board is `dir=ltr`; the art is never
  mirrored, so anything with a left/right reading looks wrong on one side.
- **`tint: "seat"` art is a mask:** flat shapes on transparent, no gradients, no
  outline — the seat colour and the CSS shading fill it in. Cut-outs (recesses,
  a hole in a ring) are fine and read as highlights.
- **`tint: "original"` art keeps its own colours**, so it must stay
  colour-neutral: the seat colour still comes from the yard, the start cell, the
  home column and the movable ring.
