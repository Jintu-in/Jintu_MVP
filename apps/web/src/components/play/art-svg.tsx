import { flame, type Mood } from "./art";

/**
 * Draws a string from art.ts. `inner` must be our own constant markup, never
 * anything a visitor typed.
 */
export function Art({
  inner,
  viewBox,
  label,
  className,
  style,
  stretch = false,
}: {
  inner: string;
  viewBox: string;
  /** Leave out for decoration: the drawing is then hidden from screen readers. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Fill the box whatever its shape. For landscape, never for people. */
  stretch?: boolean;
}) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      style={style}
      preserveAspectRatio={stretch ? "none" : undefined}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

export function Flame({ mood = "", width }: { mood?: Mood; width?: number }) {
  return (
    <Art
      className={`jo ${mood}`}
      viewBox="-75 -115 150 185"
      inner={flame(mood)}
      style={width ? { width } : undefined}
    />
  );
}
