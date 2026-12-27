import type { Metadata, Route } from "next";
import { notFound } from "next/navigation";
import { claimCourseCertificate } from "@/actions/course-test";
import { CertificateCard, certificateDate } from "@/components/play/certificate";
import { ClaimCertificate } from "@/components/play/claim-certificate";
import { Locked } from "@/components/play/locked";
import { ShareCertificate } from "@/components/play/share-certificate";
import { TopNav } from "@/components/play/top-nav";
import { findPlayCourse } from "@/content/play";
import { getSiteUrl } from "@/lib/env";
import { supabaseTestStore, TestNotOpen } from "@/lib/play/test-store";
import { getViewer } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your certificate", robots: { index: false } };

async function standing(userId: string, course: string) {
  try {
    const store = supabaseTestStore();
    const certificate = await store.certificateFor(userId, course);
    if (certificate) return { certificate, attempt: null };
    return { certificate: null, attempt: await store.passedAttempt(userId, course) };
  } catch (error) {
    if (error instanceof TestNotOpen) return { certificate: null, attempt: null };
    throw error;
  }
}

export default async function CertificatePage({ params }: { params: Promise<{ course: string }> }) {
  const course = findPlayCourse((await params).course);
  if (!course?.certificateTitle) notFound();

  const viewer = await getViewer();
  if (!viewer?.hasProfile) {
    const next = encodeURIComponent(`/play/${course.slug}/certificate`);
    return <Locked title="Sign in to see your certificate" href={`/join?next=${next}` as Route} action="Sign in" />;
  }

  const { certificate, attempt } = await standing(viewer.id, course.slug);
  if (certificate) {
    return (
      <main className="cv">
        <TopNav />
        <div className="in">
          <h1 className="q">It’s yours!</h1>
          <CertificateCard
            name={certificate.name}
            course={course.certificateTitle}
            score={certificate.score}
            outOf={certificate.outOf}
            date={certificateDate(certificate.issuedAt)}
          />
          <ShareCertificate url={new URL(`/certificate/${certificate.code}`, getSiteUrl()).toString()} />
          <p className="noprint">Anyone with the link can see your name and score.</p>
        </div>
      </main>
    );
  }
  if (!attempt) return <Locked title="Pass the test to open this" href={`/play/${course.slug}` as Route} />;
  return (
    <main className="cv">
      <TopNav />
      <ClaimCertificate
        course={course.slug}
        title={course.certificateTitle}
        score={attempt.score ?? 0}
        outOf={attempt.outOf}
        suggestedName={viewer.fullName ?? ""}
        claim={claimCourseCertificate}
      />
    </main>
  );
}
