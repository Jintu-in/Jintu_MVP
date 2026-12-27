"use client";

import { setSound, useSoundOn } from "@/lib/play/local-state";
import { hush, play } from "@/lib/play/sound";
import { Icon } from "./icons";

export function SoundButton() {
  const on = useSoundOn();
  return (
    <button
      type="button"
      className="ico"
      aria-label="Sound"
      aria-pressed={on}
      onClick={() => {
        setSound(!on);
        if (on) hush();
        else play("tap");
      }}
    >
      <Icon name={on ? "on" : "off"} />
    </button>
  );
}
