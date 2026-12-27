import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CertificateCard, certificateDate } from "@/components/play/certificate";
import { TopNav } from "@/components/play/top-nav";
import { findPlayCourse } from "@/content/play";
import { certificateByCode, TestNotOpen } from "@/lib/play/test-store";

/**
 * Where anyone holding a certificate's link can check that it is real. Kept
 * out of search: the person chose who to give the link to.
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certificate check", robots: { index: false, follow: false } };

export default async function CheckPage({ params }: { params: Promise<{ code: string }> }) {
  const certificate = await certificateByCode((await params).code).catch((error) => {
    if (error instanceof TestNotOpen) return null;
    throw error;
  });
  const course = certificate ? findPlayCourse(certificate.course) : null;
  if (!certificate || !course?.certificateTitle) notFound();
  return (
    <main className="cv">
      <TopNav />
      <div className="in">
        <h1 className="q">This certificate is real</h1>
        <CertificateCard
          name={certificate.name}
          course={course.certificateTitle}
          score={certificate.score}
          outOf={certificate.outOf}
          date={certificateDate(certificate.issuedAt)}
        />
        <Link href={`/play/${course.slug}` as Route} className="btn amber">
          Try the course
        </Link>
      </div>
    </main>
  );
}
