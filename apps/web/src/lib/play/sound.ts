"use client";

import { soundIsOn } from "./local-state";

/**
 * Short tones, and the device's own voice reading Jintu's own words.
 *
 * No audio files and no text-to-speech package. The voice may only ever read
 * lines written for a Jintu course: never an article, a video's words, or
 * anything else that belongs to someone else (CLAUDE.md rule 1).
 */
type Tone = [frequency: number, at: number, length?: number, shape?: OscillatorType];

const SOUNDS = {
  tap: [[520, 0, 0.07]],
  right: [[660, 0], [990, 0.1, 0.24]],
  wrong: [[230, 0, 0.16, "triangle"], [180, 0.13, 0.24, "triangle"]],
  win: [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33, 0.5]],
  light: [[392, 0, 0.3], [784, 0.12, 0.5]],
} satisfies Record<string, Tone[]>;

let audio: AudioContext | null = null;

export function play(name: keyof typeof SOUNDS) {
  if (!soundIsOn()) return;
  try {
    const ctx = (audio ??= new AudioContext());
    void ctx.resume();
    for (const [frequency, at, length = 0.14, shape = "sine"] of SOUNDS[name] as Tone[]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + at;
      osc.type = shape;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length + 0.02);
    }
  } catch {
    // No sound on this device. Nothing on screen depends on it.
  }
}

const voice = () => (typeof window === "undefined" ? undefined : window.speechSynthesis);

export function hush() {
  try {
    voice()?.cancel();
  } catch {
    // as above
  }
}

/** True when a voice can be heard, so callers can show the words instead. */
export const canSpeak = () => soundIsOn() && Boolean(voice());

export function speak(text: string, pitch = 1.1, onEnd?: () => void) {
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    onEnd?.();
  };
  const synth = voice();
  if (!soundIsOn() || !synth) return end();
  try {
    synth.cancel();
    const line = new SpeechSynthesisUtterance(text.replace(/₹\s?/g, "rupees "));
    const voices = synth.getVoices();
    line.voice =
      voices.find((v) => /en[-_]IN/i.test(v.lang)) ?? voices.find((v) => /^en/i.test(v.lang)) ?? null;
    line.lang = "en-IN";
    line.rate = 0.95;
    line.pitch = pitch;
    line.onend = end;
    line.onerror = end;
    synth.speak(line);
  } catch {
    end();
  }
}
