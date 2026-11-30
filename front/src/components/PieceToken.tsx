/**
 * The appearance of a single piece — and nothing else.
 *
 * The board keeps the piece's *behaviour*: the wrapper owns `transform`, the
 * hop/flight animations, the stacking offset, the click/keyboard handling and
 * the accessible label. This component is only the visual inside that box, so
 * swapping the look can never disturb a move that is in flight.
 *
 * Two looks are supported, both declared by the skin (see `src/skins`):
 *
 * - `seat`    a silhouette drawn as an alpha mask and painted with the seat
 *             colour, so the token always matches the yard, the start cell and
 *             the home column around it;
 * - `original` art with its own colours, drawn as-is.
 *
 * If the art is missing, slow or broken, the piece falls back to the glass disc
 * the board has always drawn — the board must never show a hole where a piece
 * is. The disc stays mounted underneath the art and crossfades out, which also
 * keeps the piece box empty-free during the first fetch.
 */

import React, { useEffect, useState } from "react";
import { skinAssetUrl, type Skin } from "../skins";

/** Soft contact shadow for the token; the old disc had the same feel. */
const TOKEN_SHADOW = "drop-shadow(0 2px 3px rgba(0,0,0,0.28))";

/**
 * The glass disc every piece used to be drawn with.
 *
 * It is still the default look and the fallback, so it stays exactly as it was:
 * a white base, a tinted core and a small highlight.
 */
export const PieceDisc: React.FC<{ color: string; className?: string }> = ({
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
  /** The resolved skin; see `resolveSkin()` in `src/skins`. */
  skin: Skin;
  /** Seat colour, used to paint a `seat` silhouette. */
  color: string;
  /** Placement classes the call site already used for the disc. */
  className?: string;
}

type ArtState = "loading" | "ready" | "failed";

export const PieceToken: React.FC<PieceTokenProps> = ({
  skin,
  color,
  className = "",
}) => {
  const { src, tint } = skin.token;
  const url = skinAssetUrl(src);
  const [artState, setArtState] = useState<ArtState>("loading");

  // Decode before showing anything: a mask that has not loaded yet paints a
  // solid square, so the art is only mounted once the browser has the file.
  useEffect(() => {
    let cancelled = false;
    setArtState("loading");

    const image = new Image();
    image.onload = () => {
      if (!cancelled) setArtState("ready");
    };
    image.onerror = () => {
      if (!cancelled) setArtState("failed");
    };
    image.src = url;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [url]);

  const showArt = artState === "ready";

  return (
    <div className={`relative rounded-full ${className}`}>
      <PieceDisc
        color={color}
        className={`absolute inset-0 transition-opacity duration-150 ${
          showArt ? "opacity-0" : "opacity-100"
        }`}
      />

      {showArt && (
        // The filter sits on this wrapper, not on the masked element: a CSS
        // filter is applied before the mask, which would clip the shadow away.
        <div
          aria-hidden="true"
          className="absolute inset-0 motion-safe:animate-fade-in"
          style={{ filter: TOKEN_SHADOW }}
        >
          {tint === "seat" ? (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: color,
                // Flat art + this wash is what gives the silhouette depth.
                backgroundImage:
                  "linear-gradient(160deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.22) 100%)",
                WebkitMaskImage: `url("${url}")`,
                maskImage: `url("${url}")`,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
              }}
            />
          ) : (
            <img
              src={url}
              alt=""
              draggable={false}
              onError={() => setArtState("failed")}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default PieceToken;
