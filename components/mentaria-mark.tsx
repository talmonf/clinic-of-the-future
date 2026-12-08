import { useId, type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function MentariaMark({ className, ...props }: IconProps) {
  const id = useId().replace(/:/g, "");
  const left = `${id}-left`;
  const right = `${id}-right`;
  const figure = `${id}-figure`;

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={left} x1="10" y1="68" x2="34" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0e4a58" />
          <stop offset="1" stopColor="#1f7d8c" />
        </linearGradient>
        <linearGradient id={right} x1="42" y1="68" x2="76" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#187888" />
          <stop offset="0.5" stopColor="#3aabae" />
          <stop offset="1" stopColor="#9ed9ce" />
        </linearGradient>
        <linearGradient id={figure} x1="40" y1="66" x2="40" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#145e6e" />
          <stop offset="1" stopColor="#2f9aa4" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${left})`}
        d="M37 67.5c-1.4-9-5.4-17-13.4-23.2-8.2-6.4-14.4-12.6-13-20.6.8-4.6 4.6-7.6 9-6.8 5.8 1 10.2 6.6 13 13.2 2.4 5.6 3.8 12 4.4 18.2.6 6.4.8 12.8 0 19.2z"
      />
      <path
        fill={`url(#${right})`}
        d="M43.4 65.6c.9-8 3.8-16.2 10-22.6 6.8-7 14.4-11 17-17.4 1.8-4.4 0-8.8-4.2-10-5.4-1.6-10.6 2.4-14.4 8.2-3.6 5.4-5.8 12-7 18.4-1.2 6.6-1.6 14.6-1.4 23.4z"
      />
      <path
        fill={`url(#${figure})`}
        d="M40 29.2c-3.6 2.4-6 6.6-5.5 11 .4 3.8 1.7 7.6 2.4 11.4.8 4.8 1 10 1.3 15 .1 2.2 1.2 3.2 1.8 3.2s1.7-1 1.8-3.2c.2-5 .4-10.2 1.3-15 .6-3.8 1.9-7.6 2.3-11.4.5-4.4-1.9-8.6-5.4-11z"
      />
      <circle cx="40" cy="19.2" r="6.15" fill={`url(#${figure})`} />
    </svg>
  );
}

export function MentariaWaves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 560" preserveAspectRatio="xMinYMax slice" className={className} aria-hidden="true">
      <path fill="#d5efeb" d="M-40 560V250C90 190 170 310 300 270C450 222 520 140 700 190V560Z" />
      <path fill="#7ec8c6" d="M-40 560V320C110 270 200 380 340 340C490 296 560 220 700 270V560Z" />
      <path fill="#1f7f8e" d="M-40 560V400C130 350 230 450 380 420C510 394 580 330 700 360V560Z" />
      <path fill="#0e4c5c" d="M-40 560V470C150 430 270 510 420 486C530 468 600 420 700 448V560Z" />
    </svg>
  );
}

export function MentariaEdge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        fill="#145868"
        d="M0 78c150-36 290-18 430-8 190 14 270-48 460-38 168 8 250 42 370 30 86-8 140-22 180-12v70H0V78z"
      />
      <path
        fill="#3aa3ab"
        d="M0 92c170-22 310 8 470 6 210-4 290-34 480-22 160 10 250 30 350 20 70-6 120-16 140-10v34H0V92z"
      />
      <path
        fill="#b7e0d8"
        d="M0 104c180-12 320 8 490 4 200-6 300-18 470-8 150 8 230 16 340 8 60-4 100-8 140-6v18H0v-16z"
      />
    </svg>
  );
}

export function MentariaSwoosh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 16" className={className} aria-hidden="true">
      <path
        d="M6 10c30-7 58-8 86-5 24 2 42 2 78-1"
        fill="none"
        stroke="#1a6574"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function strokeProps(className?: string): IconProps {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };
}

export function ServiceIcon({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case "psychology":
      return (
        <svg {...strokeProps(className)}>
          <path d="M7.5 5.5c.6 4.4 2.4 7.2 4.5 8.4 2.1-1.2 3.9-4 4.5-8.4" />
          <path d="M12 9.2V20" />
        </svg>
      );
    case "psychiatry":
      return (
        <svg {...strokeProps(className)}>
          <path d="M8 5.2v5a3.1 3.1 0 0 0 6.2 0v-5" />
          <path d="M11.1 13.2v1.2a4 4 0 0 0 4 4H16.4" />
          <circle cx="18.2" cy="18.4" r="1.7" />
          <path d="M8 4.2v.1M14.2 4.2v.1" />
        </svg>
      );
    case "organizations":
      return (
        <svg {...strokeProps(className)}>
          <circle cx="9" cy="8" r="2.1" />
          <circle cx="16.1" cy="8.7" r="1.7" />
          <path d="M4.6 18.6c.6-2.6 2.3-4 4.4-4s3.8 1.4 4.4 4" />
          <path d="M13.2 18.6c.4-2 1.7-3.1 3.1-3.1 1.5 0 2.8 1.1 3.3 3.1" />
        </svg>
      );
    case "training":
      return (
        <svg {...strokeProps(className)}>
          <path d="M3.2 10 12 5.6 20.8 10 12 14.4 3.2 10z" />
          <path d="M7 12.3V16c1.7 1.5 8.3 1.5 10 0v-3.7" />
          <path d="M20.8 10.2V16" />
        </svg>
      );
    case "assessment":
      return (
        <svg {...strokeProps(className)}>
          <path d="M12 13.2c-3.4-2.2-5.6-3.8-5.6-6A2.4 2.4 0 0 1 12 6.4a2.4 2.4 0 0 1 5.6.8c0 2.2-2.2 3.8-5.6 6z" />
          <path d="M4.8 16.2c2.2-1.2 4-1.4 7.2-.2 3 1.1 4.8 1 7.2-.4" />
          <path d="M6.4 18.6c2.2.8 3.6 1 5.6 1s3.4-.2 5.6-1.1" />
        </svg>
      );
    default:
      return null;
  }
}
