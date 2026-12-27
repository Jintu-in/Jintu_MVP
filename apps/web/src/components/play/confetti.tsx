"use client";

import { useState } from "react";

const COLOURS = ["bg-amber-500", "bg-coral-500", "bg-lagoon-500", "bg-leaf-200"];

/** One burst for a finished lesson or a pass. play.css hides it for reduced motion. */
export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 46 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 0.6}s`,
      colour: COLOURS[i % COLOURS.length],
    })),
  );
  return (
    <div className="conf" aria-hidden>
      {pieces.map((p, i) => (
        <i key={i} className={p.colour} style={{ left: p.left, animationDelay: p.delay }} />
      ))}
    </div>
  );
}
