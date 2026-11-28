/**
 * Descriptions and canonical links for known works. Citation counts come
 * from Google Scholar. The published site keeps the last successful reading
 * in scholar-snapshot.json when a build cannot reach Scholar.
 *
 * Homepages are matched on the cleaned venue name.
 */
const venueHomepages: { venue: RegExp; url: string }[] = [
  {
    venue: /^Frontiers in Physiology$/i,
    url: "https://www.frontiersin.org/journals/physiology",
  },
  {
    venue: /^Bioprinting$/i,
    url: "https://www.sciencedirect.com/journal/bioprinting",
  },
  {
    venue: /^ASAIO Journal$/i,
    url: "https://journals.lww.com/asaiojournal/",
  },
  {
    venue: /^Journal for ImmunoTherapy of Cancer\b/i,
    url: "https://jitc.bmj.com/",
  },
  {
    venue: /^2025 AIChE Annual Meeting$/i,
    url: "https://www.aiche.org/conferences/aiche-annual-meeting/2025",
  },
];

export function venueHomepage(venue: string): string | undefined {
  return venueHomepages.find((entry) => entry.venue.test(venue))?.url;
}

export const knownPublicationLinks: {
  match: RegExp;
  summary: string;
  url: string;
  /** Full author line when Scholar truncates the list. */
  authors?: string;
  /** Meeting name shown beside the journal. */
  meeting?: string;
  /** Society or meeting homepage. */
  meetingUrl?: string;
}[] = [
  {
    match: /inexpensive open.?source chamber/i,
    summary:
      "Open-source hardware for controlled hypoxia and hyperoxia exposure in perinatal biology research.",
    url: "https://doi.org/10.3389/fphys.2022.891005",
  },
  {
    match: /engineering the future of organ transplantation/i,
    summary:
      "Review of organ-scale 3D bioprinting spanning design constraints, bioprinting physics, biomaterials, and translational considerations.",
    url: "https://doi.org/10.1016/j.bprint.2025.e00463",
  },
  {
    match: /navier/i,
    summary:
      "Physics-guided framing of perfusable bioorgan design using Navier–Stokes principles for bioprinting.",
    url: "https://doi.org/10.1097/mat.0000000000002834",
  },
  {
    match: /^1025\b/i,
    summary: "",
    url: "https://doi.org/10.1136/jitc-2025-sitc2025.1025",
    meeting: "SITC",
    meetingUrl: "https://www.sitcancer.org/",
    authors:
      "GM Shoemaker, J Kollings, KK Zhang, R Idnani, SR Shannon, R Blanco-Sarmiento, E Idnani, KM Luly, L Xu, SY Tzeng, JJ Green, JC Sunshine",
  },
  {
    match: /^(?!1025\b).*structurally diverse pbae/i,
    summary: "",
    url: "https://aiche.confex.com/aiche/2025/meetingapp.cgi/Paper/713417",
    authors:
      "GM Shoemaker, J Kollings, R Idnani, L Xu, R Blanco-Sarmiento, KK Zhang, SY Tzeng, JJ Green, JC Sunshine",
  },
];
