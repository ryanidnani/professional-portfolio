/** Prefix a root-relative public file path when the site is served under a base path. */
export function withBasePath(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${href}`;
}
