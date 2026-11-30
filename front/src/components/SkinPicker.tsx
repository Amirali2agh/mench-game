/**
 * The piece-look picker.
 *
 * Two placements share one list of `SKINS`:
 *
 * - `compact` — a round button in the board header that opens a small panel.
 *   Direct-link mode (Porteghal opens the room) never shows the lobby, so the
 *   board has to carry the control itself.
 * - `full` — a row of labelled choices in the lobby form.
 *
 * Both are radio groups, not menus: the choice is a single value, the current
 * one is announced, and a keyboard user tabs through the options.
 */

import React, { useEffect, useRef, useState } from "react";
import { SKINS, resolveSkin } from "../skins";
import { PieceToken } from "./PieceToken";

/** Preview colour when the player's seat colour is not known yet (the lobby). */
const PREVIEW_COLOR = "#C17D3C";

export interface SkinPickerProps {
  /** Current skin id; `""` means "no local choice, the server decides". */
  value: string;
  onChange: (id: string) => void;
  /** Seat colour used to paint a `seat` preview. */
  color?: string;
  variant?: "compact" | "full";
  disabled?: boolean;
}

const TokenPreview: React.FC<{
  skinId: string;
  color: string;
  className?: string;
}> = ({ skinId, color, className = "w-7 h-7" }) => (
  <span className={`inline-block shrink-0 ${className}`}>
    <PieceToken skin={resolveSkin(skinId)} color={color} className="w-full h-full" />
  </span>
);

export const SkinPicker: React.FC<SkinPickerProps> = ({
  value,
  onChange,
  color = PREVIEW_COLOR,
  variant = "compact",
  disabled = false,
}) => {
  const current = resolveSkin(value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close the panel on a click outside it or on Escape; without this the panel
  // would stay open behind a tap on the board.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (variant === "full") {
    return (
      <div role="radiogroup" aria-label="ظاهر مهره" className="grid grid-cols-3 gap-3">
        {SKINS.map((skin) => {
          const selected = skin.id === current.id;
          return (
            <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(skin.id)}
              className={`flex flex-col items-center gap-1 py-2 rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                selected
                  ? "bg-indigo-600/20 border-indigo-500 text-white"
                  : "bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800/80"
              } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              <TokenPreview skinId={skin.id} color={color} className="w-8 h-8" />
              <span className="text-xs font-medium">{skin.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`ظاهر مهره: ${current.label}`}
        onClick={() => setOpen((previous) => !previous)}
        className="w-[44px] h-[44px] bg-white rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.05)] flex items-center justify-center active:scale-90 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <TokenPreview skinId={current.id} color={color} />
      </button>

      {open && (
        <div
          role="radiogroup"
          aria-label="ظاهر مهره"
          // RTL page: the button is the leftmost header control, so the panel
          // grows to its right instead of leaving the screen.
          className="absolute left-0 top-[52px] z-50 w-[168px] rounded-2xl bg-white p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.18)] border border-[#E8D3B0] motion-safe:animate-fade-in"
        >
          {SKINS.map((skin) => {
            const selected = skin.id === current.id;
            return (
              <button
                key={skin.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  onChange(skin.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 rounded-xl px-2 py-1.5 text-right text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  selected
                    ? "bg-amber-50 text-[#8A5A24]"
                    : "text-[#4A443C] hover:bg-[#FAF4E6]"
                }`}
              >
                <TokenPreview skinId={skin.id} color={color} />
                <span className="flex-1">{skin.label}</span>
                {selected && (
                  <svg
                    aria-hidden="true"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SkinPicker;
