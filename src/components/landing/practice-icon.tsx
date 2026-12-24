const artwork = {
  room: (
    <>
      <path fill="var(--color-paper)" d="M12 31V19a10 10 0 0 1 20 0v12"/>
      <path d="M14 28v-3a5 5 0 1 0-7 4v7h30v-7a5 5 0 1 0-7-4v3ZM12 36v4m20-4v4M14 28h16M22 36h15" />
      <path stroke="var(--color-aqua-700)" d="M39 7v7m-3.5-3.5h7M33 4v1" />
    </>
  ),
  schedule: (
    <>
      <rect x="4" y="9" width="33" height="30" rx="5" fill="var(--color-paper)" />
      <path d="M4 18h33M12 5v8m16-8v8M11 25h3m5 0h2m-10 7h3"/>
      <circle cx="34" cy="33" r="10" fill="var(--color-aqua-100)" />
      <path pathLength={1} data-draw d="m29 33 3 3 6-7" />
    </>
  ),
  conversation: (
    <>
      <path fill="var(--color-aqua-100)" d="M32 16c7 0 12 5 12 11 0 3-1 5-3 7l1 7-7-4c-8 1-14-3-15-9" />
      <path fill="var(--color-paper)" d="M19 6C10 6 4 11 4 18c0 4 2 7 5 9l-2 8 9-5c10 1 18-4 18-12 0-7-6-12-15-12Z"/>
      <path pathLength={1} data-draw d="M12 16h14m-14 5h8"/>
    </>
  ),
};

export function PracticeIcon({ name }: { name: keyof typeof artwork }) {
  return (
    <svg className="size-12 shrink-0 text-navy-700" aria-hidden viewBox="0 0 48 48"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {artwork[name]}
    </svg>
  );
}
