# Board art

Everything here is an image and everything here is optional. Files live at
`front/public/media/`; the paths below are relative to it.

| File | Used for | Suggested size |
|------|----------|----------------|
| `background.webp` | the game screen, behind the board, the panels and the chat | 1920×1080, ≤ 200 KB |
| `pieces/<art-id>.webp` | the pieces of the player who **owns** that art | 256×256, ≤ 20 KB |

## Piece arts are owned by a player

An art is not a colour and not a seat: it belongs to a player's profile
(`player:{id}:meta.skin`), so if a player owns `gold`, **their** pieces are gold
and everyone at the table sees them that way. The other players keep the factory
pieces — the glass disc the board has always drawn — until they own an art too.

The ids are declared in `front/src/assets/index.ts`:

```ts
export const PIECE_SKINS: Record<string, string> = {
  neon: "media/pieces/neon.webp",
  gold: "media/pieces/gold.webp",
  candy: "media/pieces/candy.webp",
};
```

Adding an art is therefore one line plus one file. The ids must stay lowercase
ASCII (`^[a-z0-9_-]{1,32}$`) because they travel in the profile and the backend
drops anything else.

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
- **256×256 is enough.** A piece is never drawn larger than ~60 device pixels.
- **High contrast, no text, no direction.** The board is `dir=ltr` and nothing is
  mirrored; a piece has to read on both the cream board and the saturated yard.
- **The seat colour stays visible around it** (yard, start cell, home column), so
  the art does not have to be colour-coded — but it must not fight that colour.
- **No shadow baked in** if you want it to line up with the disc; the board adds
  none either way.

## Using PNG instead of WebP

Change the extension in `front/src/assets/index.ts` (`gold.webp` → `gold.png`).
Nothing else refers to the filenames.

## Brief for whoever makes the art

`docs/art-brief.md` holds the sizes, formats and ready-to-paste prompts for an
image generator (or an illustrator), plus a checklist to run before dropping a
file in here.

## Licence

Only add files you have the right to ship; record the source and licence here
when it is not original work.
