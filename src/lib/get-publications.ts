import { knownPublicationLinks, venueHomepage } from "@/content/publications";
import scholarSnapshot from "@/content/scholar-snapshot.json";
import type { Publication } from "@/content/types";

export const GOOGLE_SCHOLAR_USER_ID = "XKmKMLYAAAAJ";
export const GOOGLE_SCHOLAR_PROFILE_URL = `https://scholar.google.com/citations?user=${GOOGLE_SCHOLAR_USER_ID}&hl=en`;

const SCHOLAR_HEADERS = {
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "en-US,en;q=0.9",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
};

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, n: string) =>
      String.fromCodePoint(Number.parseInt(n, 10)),
    );
}

function stripTags(value: string): string {
  return decodeHtml(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function cleanVenue(venue: string): string {
  return venue
    .replace(/,?\s*\d{4}\s*$/, "")
    .replace(/,?\s+e\d+\s*$/i, "")
    .replace(/\s+\d+\s*\((?!suppl\b)[^)]*\)\s*$/i, "")
    .replace(/\s+\d+,\s*[\w.]+\s*$/, "")
    .trim();
}

function inferStatus(title: string, venue: string): Publication["status"] {
  const haystack = `${title} ${venue}`.toLowerCase();
  if (
    /^\d{3,4}\b/.test(title) ||
    /annual meeting|suppl|abstract|conference|proceedings|meetingapp/.test(
      haystack,
    )
  ) {
    return "poster";
  }
  return "published";
}

function knownWork(
  title: string,
): {
  summary: string;
  url: string;
  authors?: string;
  meeting?: string;
  meetingUrl?: string;
} | undefined {
  // Prefer the JITC poster (starts with 1025) over the similarly titled AIChE paper.
  const match = knownPublicationLinks.find((entry) => entry.match.test(title));
  return match
    ? {
        summary: match.summary,
        url: match.url,
        authors: match.authors,
        meeting: match.meeting,
        meetingUrl: match.meetingUrl,
      }
    : undefined;
}

function scholarCitationUrl(href: string): string {
  if (!href) return "";
  if (href.startsWith("http")) return href;
  return `https://scholar.google.com${href}`;
}

type ScholarRecord = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  citedBy: number;
  citedByUrl: string;
  scholarHref: string;
};

function toPublication(record: ScholarRecord): Publication {
  const known = knownWork(record.title);
  const venue = cleanVenue(record.venue);
  return {
    id: `scholar-${record.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48)}`,
    title: record.title,
    venue: venue || "Publication",
    venueUrl: venueHomepage(venue),
    meeting: known?.meeting,
    meetingUrl: known?.meetingUrl,
    year: record.year,
    authors: known?.authors || record.authors || "R Idnani",
    summary: known?.summary ?? "",
    url: known?.url ?? scholarCitationUrl(record.scholarHref),
    status: inferStatus(record.title, venue),
    citedBy: record.citedBy,
    citedByUrl: record.citedByUrl
      ? scholarCitationUrl(record.citedByUrl)
      : undefined,
    isSample: false,
  };
}

export function parseScholarProfile(html: string): Publication[] {
  const rows = [...html.matchAll(/<tr class="gsc_a_tr">([\s\S]*?)<\/tr>/g)];
  const publications: Publication[] = [];

  for (const [, row] of rows) {
    const titleMatch = row.match(
      /<a href="([^"]*)" class="gsc_a_at">([\s\S]*?)<\/a>/,
    );
    if (!titleMatch) continue;

    const title = stripTags(titleMatch[2]);
    if (!title) continue;

    const gray = [...row.matchAll(/<div class="gs_gray">([\s\S]*?)<\/div>/g)].map(
      (match) => stripTags(match[1]),
    );
    const citeMatch = row.match(
      /<a href="([^"]*)" class="gsc_a_ac[^"]*">([\s\S]*?)<\/a>/,
    );
    const yearMatch = row.match(
      /class="gsc_a_y">[\s\S]*?class="gsc_a_h[^"]*">(\d{4})/,
    );

    publications.push(
      toPublication({
        title,
        authors: gray[0] || "R Idnani",
        venue: gray[1] ?? "",
        year: yearMatch ? Number.parseInt(yearMatch[1], 10) : 0,
        citedBy: Number.parseInt(stripTags(citeMatch?.[2] ?? ""), 10) || 0,
        citedByUrl: decodeHtml(citeMatch?.[1] ?? "").trim(),
        scholarHref: decodeHtml(titleMatch[1]),
      }),
    );
  }

  return publications;
}

function sortLikeScholar(publications: Publication[]): Publication[] {
  return [...publications].sort((a, b) => {
    if (b.citedBy !== a.citedBy) return b.citedBy - a.citedBy;
    if (b.year !== a.year) return b.year - a.year;
    return a.title.localeCompare(b.title);
  });
}

async function fetchScholarPage(start: number): Promise<string | null> {
  const url = `${GOOGLE_SCHOLAR_PROFILE_URL}&cstart=${start}&pagesize=100`;
  try {
    const response = await fetch(url, {
      headers: SCHOLAR_HEADERS,
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

export function scholarSearchUrl(title: string): string {
  return `https://scholar.google.com/scholar?q=${encodeURIComponent(`intitle:"${title}"`)}`;
}

export type PublicationList = {
  items: Publication[];
  source: "google-scholar" | "saved-snapshot";
  /** ISO timestamp for the build that loaded or fell back from Scholar. */
  syncedAt: string;
};

export async function getPublications(): Promise<PublicationList> {
  const collected: Publication[] = [];
  const seen = new Set<string>();
  const syncedAt = new Date().toISOString();

  for (let start = 0; start < 500; start += 100) {
    const html = await fetchScholarPage(start);
    if (!html || !html.includes("gsc_a_tr")) break;
    const page = parseScholarProfile(html);
    if (page.length === 0) break;
    for (const pub of page) {
      if (seen.has(pub.id)) continue;
      seen.add(pub.id);
      collected.push(pub);
    }
    if (page.length < 100) break;
  }

  if (collected.length === 0) {
    console.warn(
      "Google Scholar was unavailable. Using the saved publication list.",
    );
    return {
      items: sortLikeScholar(scholarSnapshot.publications.map(toPublication)),
      source: "saved-snapshot",
      syncedAt: scholarSnapshot.syncedAt,
    };
  }
  console.log(`Loaded ${collected.length} publications from Google Scholar.`);
  return {
    items: sortLikeScholar(collected),
    source: "google-scholar",
    syncedAt,
  };
}
