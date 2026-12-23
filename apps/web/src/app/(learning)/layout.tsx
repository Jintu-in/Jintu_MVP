/**
 * The learning surfaces — the catalogue, a roadmap, a role guide, a lesson.
 *
 * Catalogue/roadmap/role pages render their own AppShell (sidebar + mobile
 * tab bar), while lessons/quizzes/holding own focused layouts. Rendering
 * SiteNav + SiteFooter here caused double navigation chrome on desktop and
 * stacked bars on mobile.
 */
export const dynamic = "force-dynamic";

export default function LearningLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="flex min-h-dvh flex-col bg-ink-50">{children}</div>;
}
