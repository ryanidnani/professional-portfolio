/**
 * Descriptions and canonical links for known works. Citation counts come
 * from Google Scholar. The published site keeps the last successful reading
 * in scholar-snapshot.json when a build cannot reach Scholar.
 */
export const knownPublicationLinks: { match: RegExp; summary: string; url: string }[] = [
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
  },
  {
    match: /^(?!1025\b).*structurally diverse pbae/i,
    summary: "",
    url: "https://aiche.confex.com/aiche/2025/meetingapp.cgi/Paper/713417",
  },
];
