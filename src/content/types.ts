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
  /** Journal homepage. Conferences have no journal link. */
  venueUrl?: string;
  status: "published" | "preprint" | "in-review" | "poster";
  citedBy: number;
  citedByUrl?: string;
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
  /** Deployed project. */
  url?: string;
  /** Source repository. */
  repoUrl?: string;
  /** Article or longer write-up. */
  writeUpUrl?: string;
};

export type SiteProfile = {
  name: string;
  tagline?: string;
  email?: string;
  links: { label: string; href: string }[];
};
