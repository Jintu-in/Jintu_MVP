import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePath } from "@/components/play/course-path";
import { PLAY_COURSES, findPlayCourse } from "@/content/play";
import { listPublishedRoadmaps } from "@/lib/roadmaps";

type Props = { params: Promise<{ course: string }> };

export const dynamicParams = false;
// The link to the rest of a roadmap appears once that roadmap is published.
export const revalidate = 300;
export const generateStaticParams = () => PLAY_COURSES.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findPlayCourse((await params).course);
  if (!course) return {};
  return {
    title: course.title,
    description: course.description,
    alternates: { canonical: `/play/${course.slug}` },
  };
}

export default async function CoursePage({ params }: Props) {
  const course = findPlayCourse((await params).course);
  if (!course) notFound();
  const more = course.roadmapDays ? course.roadmapDays - course.lessons.length : 0;
  const open = more > 0 && (await listPublishedRoadmaps().catch(() => [])).some((r) => r.slug === course.slug);
  return (
    <CoursePath
      course={course.slug}
      title={course.title}
      lessons={course.lessons.map((l) => l.name)}
      hasTest={Boolean(course.certificateTitle)}
      rest={more > 0 ? { days: more, open } : null}
    />
  );
}
