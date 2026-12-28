import type { Metadata, Route } from "next";
import { notFound } from "next/navigation";
import { startCourseTest, submitCourseTest } from "@/actions/course-test";
import { Locked } from "@/components/play/locked";
import { TestPlayer } from "@/components/play/test-player";
import { findPlayCourse } from "@/content/play";
import { PASS_MARK, QUESTIONS_PER_LESSON } from "@/lib/play/test-engine";
import { getViewer } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Final test", robots: { index: false } };

export default async function TestPage({ params }: { params: Promise<{ course: string }> }) {
  const course = findPlayCourse((await params).course);
  if (!course?.certificateTitle) notFound();

  // An account, because a certificate belongs to a person, and because the
  // sign-up is where someone confirms they are 18 or older.
  const viewer = await getViewer();
  if (!viewer?.hasProfile) {
    const next = encodeURIComponent(`/play/${course.slug}/test`);
    return <Locked title="Sign in to take the test" href={`/join?next=${next}` as Route} action="Sign in" />;
  }
  return (
    <TestPlayer
      course={course.slug}
      lessons={course.lessons.map((l) => l.name)}
      questionCount={course.lessons.length * QUESTIONS_PER_LESSON}
      toPass={PASS_MARK}
      start={startCourseTest}
      submit={submitCourseTest}
    />
  );
}
