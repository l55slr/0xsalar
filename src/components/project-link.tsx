"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { ProjectItem } from "@/config/site";

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function isGitHubUrl(url: string): boolean {
  const domain = getDomain(url).toLowerCase();
  return domain === "github.com" || domain.endsWith(".github.com");
}

export function ProjectLink({ project }: { project: ProjectItem }) {
  const [open, setOpen] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
  const domain = getDomain(project.url);
  const showLiveSite = !isGitHubUrl(project.url) && !project.previewImage;

  const handleOpen = () => {
    setOpen(true);
    setHasHovered(true);
  };

  return (
    <li
      className="relative flex items-center gap-2"
      onMouseEnter={handleOpen}
      onMouseLeave={() => setOpen(false)}
    >
      <span
        aria-hidden="true"
        className="h-[3px] w-[3px] shrink-0 rounded-full bg-[#bbb] dark:bg-[#555]"
      />
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        onFocus={handleOpen}
        onBlur={() => setOpen(false)}
        className="text-[#111] transition-colors duration-150 hover:text-black dark:text-[#ededed] dark:hover:text-white"
      >
        {project.title}
      </a>

      <div
        role="tooltip"
        aria-hidden={!open}
        className={`pointer-events-none absolute bottom-full left-0 z-50 mb-2 w-64 origin-bottom-left rounded-lg border border-black/10 bg-white p-2.5 shadow-lg transition-all duration-150 dark:border-white/10 dark:bg-[#141414] ${
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-1 scale-[0.98] opacity-0"
        }`}
      >
        {project.previewImage && (
          <div className="mb-2 overflow-hidden rounded border border-black/5 dark:border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.previewImage}
              alt={project.title}
              className="h-28 w-full object-cover"
            />
          </div>
        )}

        {showLiveSite && (
          <div className="relative mb-2 h-[148px] w-full overflow-hidden rounded border border-black/5 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.03]">
            {hasHovered && (
              <iframe
                src={project.url}
                title={project.title}
                loading="lazy"
                sandbox="allow-scripts allow-same-origin"
                tabIndex={-1}
                className="pointer-events-none h-[800px] w-[1280px] origin-top-left scale-[0.184] border-0 bg-white"
              />
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-medium text-[#111] dark:text-[#ededed]">
            {project.title}
          </span>
          <ArrowUpRight className="h-3 w-3 shrink-0 text-[#888]" />
        </div>
        <div className="truncate text-[11px] text-[#777] dark:text-[#888]">
          {domain}
        </div>
        {project.description && (
          <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-[#555] dark:text-[#a1a1a1]">
            {project.description}
          </p>
        )}
      </div>
    </li>
  );
}
