"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { claimCourseCertificate } from "@/actions/course-test";
import { play } from "@/lib/play/sound";
import { CertificateCard } from "./certificate";

export function ClaimCertificate({
  course,
  title,
  score,
  outOf,
  suggestedName,
  claim,
}: {
  course: string;
  title: string;
  score: number;
  outOf: number;
  suggestedName: string;
  claim: typeof claimCourseCertificate;
}) {
  const [name, setName] = useState(suggestedName);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, run] = useTransition();
  const router = useRouter();
  return (
    <form
      className="in"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          setProblem(null);
          const answer = await claim({ course, name }).catch(() => null);
          if (!answer?.data) {
            return setProblem(answer?.serverError ?? "That did not reach us. Try again.");
          }
          play("win");
          router.refresh();
        });
      }}
    >
      <h1 className="q">It’s yours!</h1>
      <label>
        Your name
        <input
          value={name}
          maxLength={60}
          autoComplete="name"
          placeholder="Type your name"
          aria-describedby="name-note"
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <p id="name-note">Check the spelling. You cannot change it later.</p>
      {problem ? (
        <p className="problem" role="alert">
          {problem}
        </p>
      ) : null}
      <button type="submit" className="btn amber" disabled={busy || name.trim().length < 2}>
        {busy ? "One moment" : "Get my certificate"}
      </button>
      <CertificateCard name={name.trim() || "Your name"} course={title} score={score} outOf={outOf} />
    </form>
  );
}
