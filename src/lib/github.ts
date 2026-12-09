import { cacheLife } from "next/cache";
import type { ContributionDay } from "@/components/ui/github-map";

interface GitHubContributionsApiResponse {
  contributions?: Array<{
    date: string;
    count: number;
    level?: number;
  }>;
}

/**
 * Generates an empty 365-day UTC contribution array as a safe fallback
 * when the GitHub contributions API is unreachable.
 */
function buildEmptyYear(): ContributionDay[] {
  const days: ContributionDay[] = [];
  const today = new Date();
  const start = new Date(
    Date.UTC(today.getUTCFullYear() - 1, today.getUTCMonth(), today.getUTCDate())
  );

  for (let i = 0; i <= 365; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    days.push({
      date: d.toISOString().slice(0, 10),
      count: 0,
    });
  }
  return days;
}

/**
 * Fetches the last year of public GitHub contributions for a username.
 * Cached for 1 hour via Next.js fetch revalidation.
 */
export async function getGitHubContributions(
  username: string
): Promise<ContributionDay[]> {
  "use cache";
  cacheLife("hours");

  if (!username) return buildEmptyYear();

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`
    );

    if (!res.ok) {
      return buildEmptyYear();
    }

    const json = (await res.json()) as GitHubContributionsApiResponse;
    if (!Array.isArray(json.contributions) || json.contributions.length === 0) {
      return buildEmptyYear();
    }

    return json.contributions.map((day) => ({
      date: day.date,
      count: Math.max(0, Math.floor(day.count || 0)),
    }));
  } catch {
    return buildEmptyYear();
  }
}
