"use client";

import { useEffect, useRef, useState } from "react";
import { shuffle } from "@/lib/play/test-engine";
import type { Activity } from "@/lib/play/types";
import { canSpeak, hush, play, speak } from "@/lib/play/sound";
import { Art, Flame } from "./art-svg";
import { Icon } from "./icons";

type Of<K extends Activity["kind"]> = Extract<Activity, { kind: K }>;

/** How an activity tells the player where it stands. */
export type Report = {
  /** An answer is ready to check, or not. Null means there is nothing to check. */
  onReady: (correct: boolean | null) => void;
  /** The activity finished by itself. */
  onDone: (correct: boolean) => void;
  /** Set once the player has marked it: show what was right. */
  marked: boolean;
};

export function Film({ activity: a, onDone }: { activity: Of<"film"> } & Pick<Report, "onDone">) {
  const [beat, setBeat] = useState(-1);
  const [over, setOver] = useState(false);
  const last = a.beats.length - 1;

  useEffect(() => {
    if (beat < 0 || over) return;
    const words = a.beats[beat]![0];
    const least = 1900 + words.length * 42;
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    let moving = false;
    const move = () => {
      if (moving) return;
      moving = true;
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          if (beat < last) return setBeat(beat + 1);
          setOver(true);
          play("win");
          onDone(true);
        },
        Math.max(250, least - (Date.now() - started)),
      );
    };
    // Some devices never say that a line has ended, so do not wait for ever.
    timer = setTimeout(move, least * 2.4);
    speak(words, 1.15, move);
    return () => {
      moving = true;
      clearTimeout(timer);
      hush();
    };
  }, [beat, over, a.beats, last, onDone]);

  const start = () => {
    play("tap");
    setOver(false);
    setBeat(0);
  };
  const [words, scene] = a.beats[Math.max(0, beat)]!;

  return (
    <>
      <div className="film">
        <Art key={beat} viewBox="0 0 640 360" inner={a.room + scene} label={words} />
        {beat < 0 ? (
          <button type="button" className="playb" aria-label="Play the story" onClick={start}>
            <i>
              <Icon name="play" />
            </i>
          </button>
        ) : null}
      </div>
      <div className="cap" aria-live="polite">
        {beat < 0 ? (
          "Tap to play"
        ) : over ? (
          <button type="button" className="link" onClick={start}>
            Watch again
          </button>
        ) : (
          words
        )}
      </div>
      <div className="segs" aria-hidden>
        {a.beats.map((_, i) => (
          <i key={i} className={i <= beat ? "on" : ""} />
        ))}
      </div>
    </>
  );
}

export function Sort({ activity: a, onDone }: { activity: Of<"sort"> } & Pick<Report, "onDone">) {
  const [cards, setCards] = useState(() => a.cards.map((_, i) => i));
  const [answered, setAnswered] = useState<{ side: number; correct: boolean } | null>(null);
  const [drag, setDrag] = useState(0);
  const from = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (side: number) => {
    const card = cards[0];
    if (card === undefined || answered) return;
    const correct = a.cards[card]![1] === side;
    play(correct ? "right" : "wrong");
    setAnswered({ side, correct });
    timer.current = setTimeout(() => {
      setAnswered(null);
      // A wrong card goes to the back and comes round again.
      const rest = correct ? cards.slice(1) : [...cards.slice(1), card];
      setCards(rest);
      if (rest.length === 0) onDone(true);
    }, 420);
  };

  const top = (): React.CSSProperties => {
    if (answered?.correct) {
      const way = answered.side ? 1 : -1;
      return { transform: `translateX(${way * 420}px) rotate(${way * 20}deg)`, opacity: 0 };
    }
    if (answered) return { animation: "jp-shake .4s" };
    if (drag) return { transform: `translateX(${drag}px) rotate(${drag / 14}deg)`, transition: "none" };
    return {};
  };

  return (
    <>
      <div className="sortc" aria-live="polite">
        {cards.length === 0 ? (
          <div className="sorted">
            <Flame mood="happy" />
          </div>
        ) : (
          cards.map((card, i) => (
            <div
              key={card}
              aria-hidden={i > 0}
              style={{ zIndex: 9 - i, ...(i === 0 ? top() : {}) }}
              {...(i === 0
                ? {
                    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
                      if (answered) return;
                      from.current = e.clientX;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    },
                    onPointerMove: (e: React.PointerEvent) => {
                      if (from.current !== null) setDrag(e.clientX - from.current);
                    },
                    onPointerUp: (e: React.PointerEvent) => {
                      if (from.current === null) return;
                      const moved = e.clientX - from.current;
                      from.current = null;
                      setDrag(0);
                      if (Math.abs(moved) > 80) send(moved > 0 ? 1 : 0);
                    },
                    onPointerCancel: () => {
                      from.current = null;
                      setDrag(0);
                    },
                  }
                : {})}
            >
              {a.cards[card]![0]}
            </div>
          ))
        )}
      </div>
      <div className="opts two">
        {[a.left, a.right].map((name, side) => (
          <button
            key={name}
            type="button"
            className={`opt ${answered?.side === side ? (answered.correct ? "yes" : "no") : ""}`}
            disabled={cards.length === 0}
            onClick={() => send(side)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

function Voice({ line, pitch, label }: { line: string; pitch: number; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => hush, []);
  return (
    <>
      <div className={`hear ${playing ? "on" : ""}`}>
        <button
          type="button"
          className="ico"
          aria-label={label}
          onClick={() => {
            if (!canSpeak()) return setShown(true);
            setPlaying(true);
            speak(line, pitch, () => setPlaying(false));
          }}
        >
          <Icon name="play" />
        </button>
        <div className="wave" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${-((i * 0.17) % 0.7)}s` }} />
          ))}
        </div>
      </div>
      <div className="words">
        {shown ? (
          `“${line}”`
        ) : (
          <button type="button" className="link" onClick={() => setShown(true)}>
            Show the words
          </button>
        )}
      </div>
    </>
  );
}

/** Pick one, or hear a voice first and then pick one. */
export function Choose({ activity: a, onReady, marked }: { activity: Of<"pick"> | Of<"hear"> } & Report) {
  const [order] = useState(() => {
    const all = a.options.map((_, i) => i);
    return all.length > 2 ? shuffle(all) : all;
  });
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <>
      {a.kind === "hear" ? (
        <Voice line={a.say} pitch={a.calm ? 1.05 : 0.75} label="Play the voice" />
      ) : (
        <div className="asker">
          <Flame />
        </div>
      )}
      <div className={`opts ${a.options.length === 2 ? "two" : ""}`}>
        {order.map((i) => (
          <button
            key={i}
            type="button"
            className={`opt ${optionState(marked, i === chosen, i === a.answer)}`}
            aria-pressed={i === chosen}
            onClick={() => {
              if (marked) return;
              play("tap");
              setChosen(i);
              onReady(i === a.answer);
            }}
          >
            {a.options[i]}
          </button>
        ))}
      </div>
    </>
  );
}

const optionState = (marked: boolean, chosen: boolean, right: boolean) =>
  marked ? (right ? "yes" : chosen ? "no" : "") : chosen ? "sel" : "";

export function Say({ activity: a }: { activity: Of<"say"> }) {
  return (
    <>
      <p className="sayit">“{a.say}”</p>
      <Voice line={a.say} pitch={1.05} label="Hear it first" />
    </>
  );
}

export function Spot({ activity: a, onReady, marked }: { activity: Of<"spot"> } & Report) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div className="phone">
      <div>
        {a.rows.map(([small, big], i) => (
          <button
            key={big}
            type="button"
            className={optionState(marked, i === chosen, i === a.answer)}
            aria-pressed={i === chosen}
            onClick={() => {
              if (marked) return;
              play("tap");
              setChosen(i);
              onReady(i === a.answer);
            }}
          >
            <small>{small}</small>
            {big}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Order({ activity: a, onReady, marked }: { activity: Of<"order"> } & Report) {
  const [mixed] = useState(() => {
    const all = a.steps.map((_, i) => i);
    const out = shuffle(all);
    // Never hand it over already solved.
    return out.every((v, i) => v === i) ? out.reverse() : out;
  });
  const [chosen, setChosen] = useState<number[]>([]);
  const right = a.lastOnly
    ? chosen.at(-1) === a.steps.length - 1
    : chosen.every((v, i) => v === i);
  return (
    <div className="slots">
      {mixed.map((i) => {
        const at = chosen.indexOf(i);
        return (
          <button
            key={i}
            type="button"
            className={`opt ${marked ? (right ? "yes" : "no") : at >= 0 ? "sel" : ""}`}
            aria-pressed={at >= 0}
            onClick={() => {
              if (marked) return;
              play("tap");
              // Tapping a chosen step takes back it and everything after it.
              const next = at >= 0 ? chosen.slice(0, at) : [...chosen, i];
              setChosen(next);
              const correct = a.lastOnly
                ? next.at(-1) === a.steps.length - 1
                : next.every((v, n) => v === n);
              onReady(next.length === a.steps.length ? correct : null);
            }}
          >
            <em>{at >= 0 ? at + 1 : "·"}</em>
            {a.steps[i]}
          </button>
        );
      })}
    </div>
  );
}
