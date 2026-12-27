import { JintuWordmark } from "@/components/site/jintu-wordmark";
import { seal } from "./art";
import { Art } from "./art-svg";

/** The certificate itself. The last line is a legal one: never drop it. */
export function CertificateCard({
  name,
  course,
  score,
  outOf,
  date,
}: {
  name: string;
  course: string;
  score: number;
  outOf: number;
  /** Already formatted. Left out on the sample shown on the home page. */
  date?: string;
}) {
  return (
    <div className="cert">
      <JintuWordmark className="wm" aria-hidden />
      <p className="by">Certified by Jintu Academy</p>
      <p>This certifies that</p>
      <p className="nm">{name}</p>
      <p>passed the final test for</p>
      <p className="cr">{course}</p>
      <div className="rw">
        <p>
          <b>
            {score} of {outOf}
          </b>
          {date ? <span>{date}</span> : null}
        </p>
        <Art viewBox="-60 -60 120 130" inner={seal} />
      </div>
      <p className="fine">
        A Jintu Academy course certificate. Not a government or university qualification.
      </p>
    </div>
  );
}

/** Indian dates, whatever clock the server runs on. */
export const certificateDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
