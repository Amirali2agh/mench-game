# Board art

These files live at `front/public/media/` (the paths below are relative to it)
and both kinds are optional:

| File | Used for | Suggested size |
|------|----------|----------------|
| `background.webp` | the game screen, behind the board, the panels and the chat | 1920×1080, ≤ 200 KB |
| `pieces/red.webp` | player 0 (red) | 256×256, ≤ 20 KB |
| `pieces/blue.webp` | player 1 (blue) | 256×256, ≤ 20 KB |
| `pieces/green.webp` | player 2 (green) | 256×256, ≤ 20 KB |
| `pieces/yellow.webp` | player 3 (yellow) | 256×256, ≤ 20 KB |

The paths are declared once, in `front/src/assets/index.ts`. Dropping a file at
one of those paths is the whole job — no code change and no font/config edit.

## Rules

- **Transparent, square, full-bleed** for a piece. The board sizes it to 80% of
  a cell (roughly 30 CSS px on a phone), and the box already leaves room for the
  movable ring, so padding baked into the PNG only makes the piece smaller.
- **256×256 is enough.** A piece is never drawn larger than ~60 device pixels.
- **High contrast, no text, no direction.** The board is `dir=ltr` and nothing is
  mirrored; a piece has to read on both the cream board and the saturated yard.
- **The seat colour stays visible around it** (yard, start cell, home column), so
  the art itself does not have to be colour-coded — but it must not fight it.
- A missing or broken file is safe: that piece is drawn as the default glass
  disc. The backdrop can be absent too; the flat page colour is still the design.

## Using PNG instead of WebP

Change the extensions in `front/src/assets/index.ts` (`red.webp` → `red.png`,
…) or keep both by editing that one map. Nothing else refers to the filenames.

## Licence

Only add files you have the right to ship; record the source and licence next to
the file (or in a table here) when it is not original work.
