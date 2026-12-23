import type { ReactNode } from "react";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

export function TextLink({
  href,
  children,
  className,
  tone = "link",
  external = href.startsWith("http") ||
    href.startsWith("mailto:") ||
    href.toLowerCase().endsWith(".pdf"),
}: {
  href: string;
  children: ReactNode;
  className?: string;
  /** Ink titles underline on hover. Navy is for venues, citations, and profile links. */
  tone?: "link" | "ink";
  external?: boolean;
}) {
  return (
    <a
      href={withBasePath(href)}
      className={cn(
        "underline-offset-[0.18em] hover:underline focus-visible:outline-none focus-visible:underline",
        tone === "ink" ? "text-[var(--ink)]" : "text-[var(--link)]",
        className,
      )}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : undefined)}
    >
      {children}
    </a>
  );
}
