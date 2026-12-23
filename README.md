# Ryan Idnani — Portfolio

A curated public index for **Ryan Idnani**: selected publications, peer review, and independent projects in bioengineering, data, and computation.

Calm typography, muted palette, minimal chrome. It complements LinkedIn rather than repeating a résumé.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43127](http://127.0.0.1:43127).

Production build:

```bash
npm run build
npm start
```

## Updating content

Edit the typed modules under `src/content/`:

| File | Purpose |
| --- | --- |
| `profile.ts` | Name, tagline, and profile links |
| `publications.ts` | One record per work, keyed by its Google Scholar title: canonical link, summary, venue, and meeting. The file order is the order shown on the site. Citation counts are filled in from Scholar at build time, or from `scholar-snapshot.json` when Scholar is unreachable. |
| `peer-reviews.ts` | Acknowledged reviews, and confidential reviews counted by journal |
| `projects.ts` | Personal builds, with separate live, source, and write-up links |

### Peer reviews

Every review links to the journal homepage. Unpublished manuscripts stay confidential: record the journal, year, role, and that homepage, and do not add a manuscript title, an editorial decision, or a link to the manuscript. Add a title and acknowledgment link only after the journal has publicly named the reviewer.

### Projects

The title links to where the project lives. Set `url` for a deployed project. If there is no live site, set `writeUpUrl` or `repoUrl` and the title links there instead. A poster PDF belongs in `public/`, with `writeUpUrl` pointing at that file.

`isSample: true` badges an entry that is not yet verified. Verified entries keep it `false`. Do not invent claims.

## Out of scope

No auth, database, CMS, or contact backend—email uses a simple `mailto:` link.
