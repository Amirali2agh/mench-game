# Piece arts

Sticker-style token faces for Mench, one per player skin id. A token belongs to
a player's profile (`player:{id}:meta.skin`), so every seat with that id draws
the same pieces; seats without an art keep the factory glass disc.

All files are used as delivered — no crop, no resize — and every entry declares
`clip: "circle"` (see `front/src/assets/index.ts`): the renderer clips the
opaque square to a disc in CSS, exactly like the original `classic` art.

## Intake (user zip, Dec 2026)

34 of 42 files kept. Rejected and why:

| File | Reason |
| ---- | ------ |
| `BMW Roundel Emblem-1.png`, `bmw_colors_circle.webp` | BMW trademark (letters / trade dress) |
| 2× Barcelona crests, Real Madrid crest | club trademarks (+ lettering) |
| 2× rifle discs | weapons, off-brief for the game |
| 64px red car | below usable resolution |

Kept files are stored at native resolution (128–1254px, mixed PNG/WebP) — the
board scales them down itself.

## Catalogue

| Skin id | Token |
| --- | --- |
| `car-blue`, `car-teal` | sports-car badges |
| `disc-blue` | plain blue disc |
| `dragon-gold-black`, `dragon-gold-blue`, `dragon-gold-green`, `dragon-gold-red`, `dragon-green-gold`, `dragon-red-green` | Chinese dragons |
| `flag-argentina`, `flag-iran`, `flag-portugal`, `flag-russia`, `flag-usa` | national flags |
| `jaguar-blue`, `jaguar-green`, `leopard-gold`, `leopard-white` | big cats |
| `lion-blue`, `lion-green`, `lion-red`, `lion-yellow` | crowned lions (seat-colour set) |
| `mandala-green`, `mandala-rangoli`, `mandala-red` | rosettes |
| `moon-red` | crescent moon |
| `persian-green`, `persian-red`, `persian-yellow` | Persian emblems |
| `zombie-blue`, `zombie-gold`, `zombie-green`, `zombie-lime`, `zombie-red` | zombies |

Only add files you have the right to ship; record the source and licence here
when it is not original work.
