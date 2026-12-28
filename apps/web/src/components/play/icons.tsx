const PATHS = {
  close: <path d="M5 5l14 14M19 5L5 19" />,
  on: (
    <>
      <path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor" />
      <path d="M17 9q3 3 0 6" />
    </>
  ),
  off: (
    <>
      <path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </>
  ),
  play: <path d="M7 4l13 8-13 8z" fill="currentColor" />,
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}
