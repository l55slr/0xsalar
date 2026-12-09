import { Suspense } from "react";
import { PlatformIcons } from "@/components/platform-icons";
import { ProjectLink } from "@/components/project-link";
import { GitHubCalendar } from "@/components/ui/github-map";
import { ModeToggler } from "@/components/ui/mode-toggler";
import { siteConfig } from "@/config/site";
import { getGitHubContributions } from "@/lib/github";

async function GitHubHeatmapSection() {
  const contributions = await getGitHubContributions(siteConfig.githubUsername);
  return <GitHubCalendar data={contributions} minWeeks={53} />;
}

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-white px-6 py-12 text-[#111] dark:bg-[#0a0a0a] dark:text-[#ededed]">
      <div className="fixed top-5 right-5 z-40">
        <ModeToggler className="h-7 w-7 rounded-md border-black/10 bg-transparent text-[#666] hover:bg-black/5 hover:text-[#111] dark:border-white/10 dark:text-[#888] dark:hover:bg-white/5 dark:hover:text-[#ededed]" />
      </div>

      <h1 className="sr-only">{siteConfig.name}</h1>

      <div className="w-full max-w-[420px]">
        <p className="mb-3 text-[13px] leading-[1.6] text-[#555] dark:text-[#a1a1a1]">
          {siteConfig.bio.prefix}
          <a
            href={siteConfig.bio.nameUrl}
            target="_blank"
            rel="noopener noreferrer me"
            className="text-[#111] transition-colors duration-150 hover:text-black dark:text-[#ededed] dark:hover:text-white"
          >
            {siteConfig.bio.name}
          </a>
          {siteConfig.bio.suffix}
        </p>

        {siteConfig.projects.length > 0 && (
          <ul
            aria-label="Projects"
            className="mb-4 list-none text-[13px] leading-[1.6] text-[#555] dark:text-[#a1a1a1]"
          >
            {siteConfig.projects.map((project) => (
              <ProjectLink key={project.url} project={project} />
            ))}
          </ul>
        )}

        <div className="mt-3">
          <PlatformIcons platforms={siteConfig.platforms} />
        </div>

        <section aria-label="GitHub contributions" className="mt-6">
          <Suspense
            fallback={
              <div className="h-[130px] w-full animate-pulse rounded-md bg-black/5 dark:bg-white/5" />
            }
          >
            <GitHubHeatmapSection />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
