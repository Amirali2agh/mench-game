/**
 * A piece's appearance: the art image for its seat, or the factory disc.
 *
 * This is only the visual inside the piece box. The board keeps the behaviour —
 * the wrapper owns `transform`, the hop/flight animations, the stacking offset,
 * the click/keyboard handling and the accessible label — so swapping the look
 * can never disturb a move that is in flight.
 *
 * The disc stays underneath until the image has actually loaded and fades out
 * then, which means a slow, missing or broken file shows the factory piece the
 * board has always drawn instead of a hole or a broken-image icon.
 */

import React, { useState } from "react";
import { assetUrl, pieceArt } from "../assets";

/** The factory piece: the glass disc every piece is drawn with by default. */
const FactoryDisc: React.FC<{ color: string; className?: string }> = ({
  color,
  className = "",
}) => (
  <div
    // NOTE: no `relative` here on purpose. The caller positions this disc
    // with `absolute inset-0`; adding `relative` would win the cascade for
    // `position`, drop the inset sizing, collapse the height to zero and turn
    // every piece into a horizontal line. The gloss orients itself against
    // the wrapper, and the inner color block is relative itself.
    className={`rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.25)] flex items-center justify-center ${className}`}
    // Seat-color outline so the disc reads on busy board art, not just on the
    // flat code board. `boxShadow` (not a Tailwind ring) because the color is
    // dynamic per seat.
    style={{ boxShadow: `0 0 0 2px ${color}, 0 3px 8px rgba(0,0,0,0.25)` }}
  >
    <div
      className="w-[70%] h-[70%] rounded-full relative overflow-hidden"
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-white/10 to-transparent rounded-full" />
    </div>
    <div className="absolute top-[8%] left-[15%] w-[30%] h-[20%] rounded-full bg-white/60 blur-[1px] rotate-[-20deg]" />
  </div>
);

export interface PieceTokenProps {
  /** Art id owned by the piece's player; empty or unknown means "factory". */
  skinId?: string | null;
  /** Seat colour, used by the factory disc. */
  color: string;
  /** Placement classes the call site used for the disc. */
  className?: string;
}

type ArtState = "loading" | "ready" | "broken";

export const PieceToken: React.FC<PieceTokenProps> = ({
  skinId,
  color,
  className = "",
}) => {
  const art = pieceArt(skinId);
  const [artState, setArtState] = useState<ArtState>("loading");
  const showArt = art !== null && artState === "ready";
  // A round token delivered on a square, opaque background is clipped to a disc
  // here instead of in the file: the game's pieces are round, and the art must
  // stay exactly as it was uploaded.
  const clipped = art?.clip === "circle";

  return (
    <div className={`relative rounded-full ${className}`}>
      <FactoryDisc
        color={color}
        className={`absolute inset-0 transition-opacity duration-150 ${
          showArt ? "opacity-0" : "opacity-100"
        }`}
      />

      {art && artState !== "broken" && (
        <img
          src={assetUrl(art.src)}
          alt=""
          draggable={false}
          onLoad={() => setArtState("ready")}
          onError={() => setArtState("broken")}
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-150 ${
            clipped
              ? // `object-cover` + a slight zoom pushes the antialiased rim of
                // the drawn circle outside the clip, so no dark edge stays.
                "object-cover rounded-full scale-[1.03]"
              : "object-contain"
          } ${showArt ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
};

export default PieceToken;
