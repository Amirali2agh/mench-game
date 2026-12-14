# Board art

Everything here is an image and everything here is optional. Files live at
`front/public/media/`; the paths below are relative to it.

| File | Used for | Suggested size |
|------|----------|----------------|
| `background.png` | the game screen, behind the board, the panels and the chat | 941×1672, as delivered (issue #98) |
| `pieces/classic.png` | any player whose profile carries the `classic` art | 1254×1254, as delivered (issue #97) |
| `pieces/<art-id>.png` | the pieces of the player who **owns** that art | 1024×1024, as generated |
| `boards/<name>.webp` | the board faces (see below and [`boards/README.md`](boards/README.md)) | 1024×1024, grid-cropped |

## Board skin

`BOARD_SKIN` in `front/src/assets/index.ts` is the default board face drawn on
the 11×11 grid instead of the code-drawn cells. The host app may pick another
face per player with `?board=<id>` (`resolveBoardSkin`), where `<id>` is a key
of `BOARD_SKINS`; an absent or unknown id falls back to the default. Every face
must tile the board edge-to-edge on the exact engine geometry (rows 0-10 top to
bottom, cols 0-10 left to right; track 40 cells, 16 home cells, 1 goal, four
4×4 yards) and it is painted onto the inner grid box, never the padded outer
panel, so art cells and logical cells coincide. Track pieces are 0.8 cells wide
and yard pieces ~1.5: every track cell needs a drawn ring the piece fits
inside, and every yard needs its slot circles at the slot centres the engine
uses (corners keep their canonical colours: top-left blue, top-right green,
bottom-left red, bottom-right yellow). Set `BOARD_SKIN` to `null` to restore
the code-drawn board; either way the piece positions and animations are
untouched — only the face changes.

## Piece arts are owned by a player

An art is not a colour and not a seat: it belongs to a player's profile
(`player:{id}:meta.skin`), so if a player owns `gold`, **their** pieces are gold
and everyone at the table sees them that way. The other players keep the factory
pieces — the glass disc the board has always drawn — until they own an art too.

The ids are declared in `front/src/assets/index.ts`:

```ts
export const PIECE_SKINS: Record<string, string> = {
  classic: { src: "media/pieces/classic.png", clip: "circle" },
};
```

Adding an art is therefore one line plus one file. The ids must stay lowercase
ASCII (`^[a-z0-9_-]{1,32}$`) because they travel in the profile and the backend
drops anything else.

An art may also declare `clip: "circle"`. That is for art delivered as a round
token on a square, opaque background (no alpha, e.g. a generated PNG with a black
backdrop): the renderer clips it to a disc in CSS instead of asking anyone to cut
the file out. `classic` uses it.

Where the profile gets its `skin`:

| Entry point | Field |
|---|---|
| `POST /api/rooms` (the platform opens a match) | `player1_skin`, `player2_skin` |
| `POST /api/rooms/{id}/join` | `player_skin` |
| `WS /ws/queue` (matchmaking) | `?playerSkin=` |
| `WS /ws/room/{id}` | `?playerSkin=`, only when no profile is stored yet |

A player who has no art — or whose art id this build does not know — is drawn as
the factory disc. A broken or missing **file** does the same: the disc stays and
the broken image is dropped, so the board can never show a hole.

## Rules for a piece image

- **Transparent, square, full-bleed.** The board sizes it to 80% of a cell
  (roughly 30 CSS px on a phone), and the box already leaves room for the movable
  ring, so padding baked into the file only makes the piece smaller.
- **Use the generated file as it is.** No crop, no resize, no background removal:
  the board scales the image down itself. A 1024×1024 PNG is fine; if the tool
  can also export a smaller copy, smaller loads faster in the WebView.
- **High contrast, no text, no direction.** The board is `dir=ltr` and nothing is
  mirrored; a piece has to read on both the cream board and the saturated yard.
- **The seat colour stays visible around it** (yard, start cell, home column), so
  the art does not have to be colour-coded — but it must not fight that colour.
- **No shadow baked in** if you want it to line up with the disc; the board adds
  none either way.

## Using PNG instead of WebP

The paths are `.png` because that is what an image model outputs with alpha. If
your tool exports `.webp` or `.jpg` instead, edit the extension in
`front/src/assets/index.ts`; nothing else refers to the filenames.

## Brief for whoever makes the art

`docs/art-brief.md` holds the sizes, formats and ready-to-paste prompts for an
image generator (or an illustrator), plus a checklist to run before dropping a
file in here.

## Licence

Only add files you have the right to ship; record the source and licence here
when it is not original work.
