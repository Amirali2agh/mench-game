# Board arts

Validated candidate board faces for Mench. Each file is a 1024×1024 WebP cropped
to the artwork's own 11×11 playing grid, so it can be dropped onto the board by
setting `BOARD_SKIN` in `front/src/assets/index.ts` to
`media/boards/<name>.webp`.

![Contact sheet](contact-sheet.webp)

## Intake checklist (applied to every file here)

1. **Grid box, not image box.** Generated boards come with paper margins or a
   decorative frame; painted at `100% 100%` a frame shifts every cell inward by
   its width. The crop is chosen so the artwork's grid — not its border — fills
   the square.
2. **11×11 fit verified, not assumed.** An 11-division overlay was drawn on each
   crop and checked cell-edge-to-line: yard panels must occupy exactly 4×4 and
   every track cell edge must land on a line.
3. **Seat colours** must be TL blue `#277DA1`, TR green `#43AA8B`, BL red
   `#F94144`, BR yellow `#F9C74F` (piece colours are derived from these).
4. **Yard slots** at half-cell-inset centres, four per yard, wide enough for the
   ~1.5-cell yard piece.

## Catalogue

| Art | Theme | Source crop (px, of 1024²) | Grid fit |
| --- | --- | --- | --- |
| `circuit-amber.webp` | PCB traces, copper rings, amber | `44,44 → 976,976` | pass |
| `circuit-jade.webp` | same board, jade/gold palette | `38,50 → 974,986` | pass |
| `stadium.webp` | football pitch yards, ball tokens | `56,55 → 970,971` | pass |
| `arcana.webp` | esoteric sigils, parchment, black frame | `47,48 → 976,977` | pass |
| `garden.webp` | floral vine yards, cream track | `20,12 → 1012,1004` | pass |
| `cosmos.webp` | night-sky yards, star fields, thick frame | `107,107 → 918,916` | pass |
| `gears.webp` | steampunk wheels and conveyor track | `48,48 → 972,972` | pass |

Every crop was produced by locating the inner grid (cream-cell bbox, strong-edge
lines for dark-framed art, or edge-energy maximisation on the 11 lines) and then
verified visually with a magenta 11-division overlay.

## What to watch when swapping

- A skin owns **all** cell visuals: colours, arrows, goal triangles and yard
  panels disappear from the code-drawn board. Faces whose track arrows are
  decorative or missing lose the direction cue.
- Pieces stay 0.8 cells on track and ~1.5 in yards regardless of the art, so a
  face whose track cells are smaller than the piece will look crowded. Measured
  ring diameters are in the intake notes for the prompt in
  `docs/art-brief.md` / the skill reference.
- Swapping is one line: `BOARD_SKIN = "media/boards/<name>.webp"`. Setting it to
  `null` restores the legacy code-drawn board.
