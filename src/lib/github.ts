import { cacheLife } from "next/cache";
import type { ContributionDay } from "@/components/ui/github-map";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidContributionDay(
  value: unknown,
): value is { date: string; count: number } {
  if (!isRecord(value)) return false;

  const { date, count } = value;
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    typeof count !== "number" ||
    !Number.isSafeInteger(count) ||
    count < 0
  ) {
    return false;
  }

  const timestamp = Date.parse(`${date}T00:00:00Z`);
  return (
    Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === date
  );
}

function parseContributions(value: unknown): ContributionDay[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;

  const days: ContributionDay[] = [];
  const seenDates = new Set<string>();
  for (const entry of value) {
    if (!isValidContributionDay(entry) || seenDates.has(entry.date)) {
      return null;
    }
    seenDates.add(entry.date);
    days.push({ date: entry.date, count: entry.count });
  }

  return days;
}

/**
 * Fetches the last year of public GitHub contributions for a username.
 * Returns null when the upstream service fails or returns malformed data.
 */
export async function getGitHubContributions(
  username: string,
): Promise<ContributionDay[] | null> {
  "use cache";
  cacheLife("hours");

  if (!username) return null;

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    );

    if (!res.ok) return null;

    const payload: unknown = await res.json();
    if (!isRecord(payload)) return null;
    return parseContributions(payload.contributions);
  } catch {
    return null;
  }
}
