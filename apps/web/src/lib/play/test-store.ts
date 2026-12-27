import "server-only";
import { randomBytes } from "node:crypto";
import { createClient as createSupabaseClient, type PostgrestError } from "@supabase/supabase-js";
import { getServiceEnv } from "@/lib/env";
import type { Attempt, Certificate, TestStore } from "./course-test";
import type { DealtQuestion } from "./types";

/**
 * Attempts and certificates, in the tables from migration 0039.
 *
 * Uses the service key, because no browser may write a score and RLS gives
 * nobody that right. So every caller must already have checked who the person
 * is with getUser(), and every query here names the user id.
 */

/** The tables or the key are not there yet, so the test cannot open. */
export class TestNotOpen extends Error {}

function admin() {
  const env = getServiceEnv();
  if (!env) throw new TestNotOpen("no service key configured");
  return createSupabaseClient(env.url, env.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function check(error: PostgrestError | null, doing: string) {
  if (!error) return;
  // 42P01 from Postgres, PGRST205 from the API's schema cache: no such table.
  if (error.code === "42P01" || error.code === "PGRST205") {
    throw new TestNotOpen("migration 0039 has not been applied");
  }
  throw new Error(`${doing} failed: ${error.code} ${error.message}`);
}

const ATTEMPT = "id, questions, started_at, submitted_at, score, out_of, passed";
type AttemptRow = {
  id: string;
  questions: DealtQuestion[];
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  out_of: number;
  passed: boolean | null;
};
const toAttempt = (r: AttemptRow): Attempt => ({
  id: r.id,
  questions: r.questions,
  startedAt: new Date(r.started_at),
  submittedAt: r.submitted_at ? new Date(r.submitted_at) : null,
  score: r.score,
  outOf: r.out_of,
  passed: r.passed,
});

const CERTIFICATE = "code, course, name, score, out_of, issued_at";
type CertificateRow = {
  code: string;
  course: string;
  name: string;
  score: number;
  out_of: number;
  issued_at: string;
};
const toCertificate = (r: CertificateRow): Certificate => ({
  code: r.code,
  course: r.course,
  name: r.name,
  score: r.score,
  outOf: r.out_of,
  issuedAt: new Date(r.issued_at),
});

/** 16 characters from a 32-letter alphabet: 80 random bits. */
function newCode(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz234567";
  return [...randomBytes(16)].map((b) => alphabet[b % 32]).join("");
}

export function supabaseTestStore(): TestStore {
  const db = admin();
  return {
    async attemptsSince(userId, course, since) {
      const { data, error } = await db
        .from("course_attempts")
        .select(ATTEMPT)
        .eq("user_id", userId)
        .eq("course", course)
        .gte("started_at", since.toISOString())
        .order("started_at", { ascending: false });
      check(error, "reading attempts");
      return ((data ?? []) as AttemptRow[]).map(toAttempt);
    },
    async createAttempt(userId, course, questions) {
      const { data, error } = await db
        .from("course_attempts")
        .insert({ user_id: userId, course, questions, out_of: questions.length })
        .select("id")
        .single();
      check(error, "starting an attempt");
      return (data as { id: string }).id;
    },
    async findAttempt(userId, course, id) {
      const { data, error } = await db
        .from("course_attempts")
        .select(ATTEMPT)
        .eq("id", id)
        .eq("user_id", userId)
        .eq("course", course)
        .maybeSingle();
      check(error, "reading an attempt");
      return data ? toAttempt(data as AttemptRow) : null;
    },
    async recordResult(userId, id, result) {
      const { data, error } = await db
        .from("course_attempts")
        .update({
          submitted_at: new Date().toISOString(),
          score: result.score,
          passed: result.passed,
          weakest_lesson: result.weakestLesson,
        })
        .eq("id", id)
        .eq("user_id", userId)
        // Two submissions at once: the second matches no row.
        .is("submitted_at", null)
        .select("id");
      check(error, "marking an attempt");
      return (data ?? []).length === 1;
    },
    async passedAttempt(userId, course) {
      const { data, error } = await db
        .from("course_attempts")
        .select(ATTEMPT)
        .eq("user_id", userId)
        .eq("course", course)
        .eq("passed", true)
        .order("submitted_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      check(error, "reading a passed attempt");
      return data ? toAttempt(data as AttemptRow) : null;
    },
    async certificateFor(userId, course) {
      const { data, error } = await db
        .from("course_certificates")
        .select(CERTIFICATE)
        .eq("user_id", userId)
        .eq("course", course)
        .maybeSingle();
      check(error, "reading a certificate");
      return data ? toCertificate(data as CertificateRow) : null;
    },
    async issueCertificate(userId, course, attempt, name) {
      const { error } = await db.from("course_certificates").upsert(
        {
          code: newCode(),
          user_id: userId,
          course,
          attempt_id: attempt.id,
          name,
          score: attempt.score,
          out_of: attempt.outOf,
        },
        // Two claims at once: the first one stands.
        { onConflict: "user_id,course", ignoreDuplicates: true },
      );
      check(error, "issuing a certificate");
    },
  };
}

/** For the public check page: one certificate, by the code in its link. */
export async function certificateByCode(code: string): Promise<Certificate | null> {
  if (!/^[a-z2-7]{16}$/.test(code)) return null;
  const { data, error } = await admin()
    .from("course_certificates")
    .select(CERTIFICATE)
    .eq("code", code)
    .maybeSingle();
  check(error, "checking a certificate");
  return data ? toCertificate(data as CertificateRow) : null;
}
