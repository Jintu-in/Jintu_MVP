import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/play/lesson-player";
import { PLAY_COURSES, findPlayCourse } from "@/content/play";

type Props = { params: Promise<{ course: string; lesson: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  PLAY_COURSES.flatMap((c) => c.lessons.map((_, i) => ({ course: c.slug, lesson: String(i + 1) })));

async function find(params: Props["params"]) {
  const { course: slug, lesson: number } = await params;
  const course = findPlayCourse(slug);
  const index = Number(number) - 1;
  const lesson = course?.lessons[index];
  return course && lesson ? { course, index, lesson } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  return {
    title: `${found.lesson.name} · ${found.course.title}`,
    description: found.course.description,
    alternates: { canonical: `/play/${found.course.slug}/${found.index + 1}` },
  };
}

export default async function LessonPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  return (
    <LessonPlayer
      course={found.course.slug}
      index={found.index}
      lesson={found.lesson}
      total={found.course.lessons.length}
    />
  );
}
