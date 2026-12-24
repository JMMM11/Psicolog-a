export function CoastArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 440 225" className={className} fill="none">
      <path d="M13 163C36 65 108 13 214 8s185 53 204 155Z" fill="#eef3fd" />
      <circle cx="260" cy="101" r="51" fill="#a9def4" />
      <circle cx="260" cy="101" r="61" stroke="#6cc4ea" />
      <path d="M8 158Q69 140 109 126T223 135T330 126T428 158Z" fill="#b9cdf6"/>
      <path d="M1 158Q62 96 122 131T251 143Q348 87 398 132L437 158Z" fill="#2b5fd9" opacity=".74" />
      <path d="M7 159H432L350 185Q260 216 179 206Z" fill="#d3effa" />
      <g stroke="#234fb8" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 158H438M22 166H147M186 167H217M318 166H416M102 175H193M269 177H361M142 184H177M211 188H307M253 195H284M197 202H241" />
        <path data-draw pathLength={1} d="M107 74q11-2 19 6 4-12 16-14M157 45q6-1 12 4 4-7 10-7M72 50q7-1 10 3 3-6 9-6"/>
      </g>
      <path d="M195 160H319L247 164L296 168L222 173L266 177L214 179L265 173L210 169L255 165Z" fill="white" />
    </svg>
  );
}
