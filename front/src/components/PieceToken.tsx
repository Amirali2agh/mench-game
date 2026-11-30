/**
 * A piece's appearance: the art file for its colour, or the glass disc.
 *
 * This is only the visual inside the piece box. The board keeps the behaviour —
 * the wrapper owns `transform`, the hop/flight animations, the stacking offset,
 * the click/keyboard handling and the accessible label — so swapping the look
 * can never disturb a move that is in flight.
 *
 * The disc stays underneath until the image has actually loaded and fades out
 * then, which means a slow, missing or broken file shows the disc the board has
 * always drawn instead of a hole or a broken-image icon.
 */

import React, { useState } from "react";
import { assetUrl, PIECE_ART } from "../assets";

/** The glass disc every piece is drawn with when there is no art for it. */
const PieceDisc: React.FC<{ color: string; className?: string }> = ({
  color,
  className = "",
}) => (
  <div
    className={`rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.25)] flex items-center justify-center relative ${className}`}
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
  /** Canonical colour seat of the piece: 0 red, 1 blue, 2 green, 3 yellow. */
  colorSeat: number;
  /** Seat colour, used by the disc fallback. */
  color: string;
  /** Placement classes the call site used for the disc. */
  className?: string;
}

type ArtState = "loading" | "ready" | "broken";

export const PieceToken: React.FC<PieceTokenProps> = ({
  colorSeat,
  color,
  className = "",
}) => {
  const src = PIECE_ART[colorSeat];
  const [artState, setArtState] = useState<ArtState>("loading");
  const showArt = Boolean(src) && artState === "ready";

  return (
    <div className={`relative rounded-full ${className}`}>
      <PieceDisc
        color={color}
        className={`absolute inset-0 transition-opacity duration-150 ${
          showArt ? "opacity-0" : "opacity-100"
        }`}
      />

      {src && artState !== "broken" && (
        <img
          src={assetUrl(src)}
          alt=""
          draggable={false}
          onLoad={() => setArtState("ready")}
          onError={() => setArtState("broken")}
          className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-150 ${
            showArt ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
};

export default PieceToken;
