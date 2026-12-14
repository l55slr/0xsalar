import type { PlatformKind, PlatformLink } from "@/config/site";

function PlatformSvg({ kind }: { kind: PlatformKind }) {
  if (kind === "github") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="block h-[13.5px] w-[13.5px]"
      >
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 9.75c0 3-1.95 5.25-7 5.25s-7-2.25-7-5.25c-.02-1.04.21-2.07.68-3-.34-1.47-.21-3.28.52-3.64s2.27.3 3.54 1.15c.75-.13 1.5-.2 2.26-.2.76-.01 1.51.05 2.26.18 1.27-.85 2.88-1.48 3.54-1.15s.86 2.17.52 3.64c.47.93.71 1.97.68 3.02M10 15a3.73 3.73 0 0 0-1 2.58V21"
        />
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M14 15c.65.7 1.01 1.62 1 2.58V21m-6-1.95c-.89.36-1.86.48-2.82.36-1.52-.52-1.12-1.9-1.9-2.47-.37-.27-.82-.42-1.28-.44"
        />
      </svg>
    );
  }

  if (kind === "email") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="block h-[13.5px] w-[13.5px]"
      >
        <rect
          width="18"
          height="14"
          x="3"
          y="5"
          rx="2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m3 7 9 6 9-6"
        />
      </svg>
    );
  }

  if (kind === "npm") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="31"
        height="18"
        viewBox="0 0 36 18"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="block h-[17px] w-[30px]"
      >
        <text
          x="18"
          y="14"
          fill="currentColor"
          fontFamily="sans-serif"
          fontSize="15"
          fontWeight="700"
          textAnchor="middle"
        >
          npm
        </text>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="block h-[13.5px] w-[13.5px]"
    >
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M7.31 3H5.62c-.75 0-1.13 0-1.33.16-.17.13-.28.34-.29.56-.01.26.21.56.64 1.17l6.04 8.53 4.65 6.57c.26.37.4.55.57.69.15.12.32.2.5.26.21.06.44.06.89.06h1.69c.75 0 1.12 0 1.33-.16.17-.13.28-.34.29-.56.01-.26-.21-.56-.64-1.17l-6.38-9-4.31-6.1c-.27-.37-.4-.55-.57-.69-.15-.12-.32-.2-.5-.26C7.99 3 7.76 3 7.31 3M19.8 3l-6.22 7.11M4.05 21l6.63-7.58"
      />
    </svg>
  );
}

export function PlatformIcons({ platforms }: { platforms: PlatformLink[] }) {
  return (
    <nav className="flex items-center justify-start gap-1" aria-label="Social links">
      {platforms.map((platform, index) => (
        <div key={platform.name} className="flex items-center gap-1">
          {index > 0 && (
            <span
              aria-hidden="true"
              className="inline-block h-[2.5px] w-[2.5px] shrink-0 rounded-full bg-[#d4d4d4] dark:bg-[#333]"
            />
          )}
          <a
            href={platform.url}
            target={platform.url.startsWith("mailto:") ? undefined : "_blank"}
            rel={
              platform.url.startsWith("mailto:")
                ? "me"
                : "noopener noreferrer me"
            }
            aria-label={platform.name}
            title={platform.name}
            className="relative -m-[5px] inline-flex items-center justify-center p-[5px] text-[#666] transition-[color,transform] duration-150 hover:-translate-y-px hover:text-[#111] dark:text-[#888] dark:hover:text-[#ededed]"
          >
            <PlatformSvg kind={platform.icon} />
          </a>
        </div>
      ))}
    </nav>
  );
}
