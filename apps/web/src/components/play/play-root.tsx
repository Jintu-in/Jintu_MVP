import { Baloo_2 } from "next/font/google";
import "./play.css";

/*
  One rounded face for everything the learner plays with. It loads only on
  pages that render <PlayRoot>, so the reading surfaces do not pay for it.
*/
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-play",
  display: "swap",
});

export function PlayRoot({ children }: { children: React.ReactNode }) {
  return <div className={`jplay ${baloo.variable}`}>{children}</div>;
}
