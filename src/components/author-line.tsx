import { profile } from "@/content";

const PROFILE_NAME_PARTS = profile.name.trim().split(/\s+/);
const PROFILE_LAST_NAME = PROFILE_NAME_PARTS.at(-1)?.toLowerCase() ?? "";
const PROFILE_FIRST_INITIAL = PROFILE_NAME_PARTS[0]?.[0]?.toLowerCase() ?? "";

function authorNames(authors: string): string[] {
  return authors
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

/** Match Scholar-style names such as "R Idnani" and "Ryan Idnani". */
function isProfileAuthor(name: string): boolean {
  const parts = name
    .replace(/\./g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length < 2 || !PROFILE_LAST_NAME) return false;

  const lastName = parts.at(-1)?.toLowerCase();
  const given = parts[0]?.toLowerCase() ?? "";
  if (lastName !== PROFILE_LAST_NAME) return false;

  return given === PROFILE_NAME_PARTS[0]?.toLowerCase() || given === PROFILE_FIRST_INITIAL;
}

function isFirstAuthor(authors: string): boolean {
  const [first] = authorNames(authors);
  return Boolean(first && isProfileAuthor(first));
}

export function AuthorLine({ authors }: { authors: string }) {
  const names = authorNames(authors);
  const firstAuthor = isFirstAuthor(authors);

  return (
    <>
      {names.map((name, index) => (
        <span key={`${name}-${index}`}>
          {index > 0 ? ", " : null}
          {isProfileAuthor(name) ? (
            <strong className="font-semibold text-[var(--ink)]">{name}</strong>
          ) : (
            name
          )}
        </span>
      ))}
      {firstAuthor ? (
        <span className="ml-2 inline-flex items-center rounded border border-[var(--line)] px-1.5 py-px text-[0.65rem] font-medium tracking-wide text-[var(--ink-muted)]">
          First author
        </span>
      ) : null}
    </>
  );
}
