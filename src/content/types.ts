export type SampleFlag = {
  /** Mark placeholder entries so real credentials are never implied. */
  isSample: boolean;
};

export type Publication = SampleFlag & {
  id: string;
  title: string;
  venue: string;
  /** Meeting, when the venue is the abstract journal. */
  meeting?: string;
  /** Meeting or society homepage. */
  meetingUrl?: string;
  year: number;
  authors: string;
  summary: string;
  url?: string;
  /** Journal or conference homepage. */
  venueUrl?: string;
  status: "published" | "preprint" | "in-review" | "poster";
  citedBy: number;
  citedByUrl?: string;
};

/**
 * Curated fields for one work on the Google Scholar profile.
 * `title` must match that profile, ignoring capitalization. Citation counts,
 * year, and the venue name are filled in from Scholar at build time.
 */
export type PublicationRecord = {
  title: string;
  summary?: string;
  /** Canonical article, DOI, or abstract page. */
  url?: string;
  /** Full author line when Scholar truncates the list. */
  authors?: string;
  /** Journal or conference homepage. */
  venueUrl?: string;
  /** Meeting name shown beside the venue. */
  meeting?: string;
  /** Society or meeting homepage. */
  meetingUrl?: string;
  /** Defaults from the Scholar venue. Set this when that guess would be wrong. */
  status?: Publication["status"];
};

/**
 * Every review links to the journal homepage.
 * Acknowledged reviews may also name the article and link to its public page.
 * Confidential reviews keep the manuscript private.
 */
export type PeerReview = SampleFlag & {
  id: string;
  venue: string;
  year: number;
  role: string;
  /** Journal homepage. Never a manuscript or decision page. */
  journalUrl: string;
} & (
    | {
        visibility: "published";
        manuscriptTitle: string;
        acknowledgmentUrl: string;
      }
    | {
        visibility: "unpublished";
      }
  );

export type PersonalProject = SampleFlag & {
  id: string;
  name: string;
  year: number;
  blurb: string;
  stack: string[];
  /** Where the project lives. The title links here. */
  url?: string;
  /** Source repository, used when there is no live project or write-up. */
  repoUrl?: string;
  /** Article, poster, or longer write-up, used when there is no live project. */
  writeUpUrl?: string;
};

export type SiteProfile = {
  name: string;
  tagline?: string;
  email?: string;
  links: { label: string; href: string }[];
};
