import type { PublicationRecord } from "./types";

/**
 * One record per work. `title` is the Google Scholar title.
 * The list order is the order shown on the site. Citation counts, year, and
 * the venue name come from Scholar. A work with no record here still appears,
 * after the curated entries, linked to its Scholar page.
 */
export const publicationRecords: PublicationRecord[] = [
  {
    title:
      "Engineering the future of organ transplantation: A comprehensive review of 3D bioprinting advances for organ bioengineering",
    summary:
      "Review of bioprinting methods, bioinks, and vascularization strategies, with quantitative design benchmarks for engineering organs for transplantation.",
    url: "https://doi.org/10.1016/j.bprint.2025.e00463",
    venueUrl: "https://www.sciencedirect.com/journal/bioprinting",
  },
  {
    title:
      "Leveraging Navier–Stokes Principles to Engineer Perfusable Bioorgans: A Physics-Guided Paradigm for Bioprinting",
    summary:
      "Physics-guided framing of perfusable bioorgan design using Navier–Stokes principles for bioprinting.",
    url: "https://doi.org/10.1097/mat.0000000000002834",
    venueUrl: "https://journals.lww.com/asaiojournal/",
  },
  {
    title:
      "An inexpensive open-source chamber for controlled hypoxia/hyperoxia exposure",
    summary:
      "Open-source hardware for controlled hypoxia and hyperoxia exposure in perinatal biology research.",
    url: "https://doi.org/10.3389/fphys.2022.891005",
    venueUrl: "https://www.frontiersin.org/journals/physiology",
  },
  {
    title:
      "1025 Engineering structurally diverse PBAE nanoparticles to restore tumor immunogenicity via antigen processing machinery pDNA delivery",
    url: "https://doi.org/10.1136/jitc-2025-sitc2025.1025",
    authors:
      "GM Shoemaker, J Kollings, KK Zhang, R Idnani, SR Shannon, R Blanco-Sarmiento, E Idnani, KM Luly, L Xu, SY Tzeng, JJ Green, JC Sunshine",
    venueUrl: "https://jitc.bmj.com/",
    meeting: "SITC",
    meetingUrl: "https://www.sitcancer.org/",
    status: "poster",
  },
  {
    title:
      "Engineering Structurally Diverse Pbae Nanoparticles to Restore Tumor Immunogenicity Via Antigen Processing Machinery Delivery",
    url: "https://aiche.confex.com/aiche/2025/meetingapp.cgi/Paper/713417",
    authors:
      "GM Shoemaker, J Kollings, R Idnani, L Xu, R Blanco-Sarmiento, KK Zhang, SY Tzeng, JJ Green, JC Sunshine",
    venueUrl: "https://www.aiche.org/conferences/aiche-annual-meeting/2025",
    status: "poster",
  },
];

function publicationTitleKey(title: string): string {
  return title.trim().toLowerCase();
}

const publicationRecordsByTitle = new Map<string, PublicationRecord>();

for (const record of publicationRecords) {
  const title = record.title.trim();
  if (!title) {
    throw new Error("A publication record is missing its Scholar title.");
  }
  const key = publicationTitleKey(title);
  if (publicationRecordsByTitle.has(key)) {
    throw new Error(`Duplicate publication title: ${title}`);
  }
  publicationRecordsByTitle.set(key, record);
}

export function publicationRecord(title: string): PublicationRecord | undefined {
  return publicationRecordsByTitle.get(publicationTitleKey(title));
}

/** Curated display order. Unlisted works sort after every recorded title. */
export function publicationOrder(title: string): number {
  const index = publicationRecords.findIndex(
    (record) => publicationTitleKey(record.title) === publicationTitleKey(title),
  );
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

/** Name curated records whose title is no longer on the Scholar list. */
export function reportUnmatchedPublicationRecords(titles: Iterable<string>): void {
  const seen = new Set([...titles].map(publicationTitleKey));
  const missing = publicationRecords.filter(
    (record) => !seen.has(publicationTitleKey(record.title)),
  );
  if (missing.length === 0) return;
  console.warn(
    `These publication records did not match a Google Scholar title:\n${missing
      .map((record) => `- ${record.title}`)
      .join("\n")}`,
  );
}
