#!/usr/bin/env python3
"""Refresh the saved Google Scholar snapshot used by the published site.

Google Scholar blocks GitHub's build servers, so the live site reads
src/content/scholar-snapshot.json whenever a direct fetch fails. Run this
from a network Scholar will answer (this Mac does). The file is rewritten
only when the publication list or citation counts change.
"""

from __future__ import annotations

import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT_PATH = ROOT / "src" / "content" / "scholar-snapshot.json"
PROFILE_URL = (
    "https://scholar.google.com/citations?user=XKmKMLYAAAAJ&hl=en"
    "&cstart={start}&pagesize=100"
)
HEADERS = {
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9",
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/129.0.0.0 Safari/537.36"
    ),
}
RECORD_KEYS = (
    "title",
    "authors",
    "venue",
    "year",
    "citedBy",
    "citedByUrl",
    "scholarHref",
)
# Scholar truncates long author lists. Keep the complete lines for these titles.
AUTHOR_OVERRIDES = (
    (
        re.compile(r"^1025\b", re.IGNORECASE),
        "GM Shoemaker, J Kollings, KK Zhang, R Idnani, SR Shannon, R Blanco-Sarmiento, E Idnani, KM Luly, L Xu, SY Tzeng, JJ Green, JC Sunshine",
    ),
    (
        re.compile(r"^(?!1025\b).*structurally diverse pbae", re.IGNORECASE),
        "GM Shoemaker, J Kollings, R Idnani, L Xu, R Blanco-Sarmiento, KK Zhang, SY Tzeng, JJ Green, JC Sunshine",
    ),
)


def decode_html(value: str) -> str:
    value = (
        value.replace("&nbsp;", " ")
        .replace("&amp;", "&")
        .replace("&quot;", '"')
        .replace("&#39;", "'")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
    )
    value = re.sub(
        r"&#x([0-9a-fA-F]+);",
        lambda match: chr(int(match.group(1), 16)),
        value,
    )
    value = re.sub(
        r"&#(\d+);",
        lambda match: chr(int(match.group(1), 10)),
        value,
    )
    return value


def strip_tags(value: str) -> str:
    return re.sub(r"\s+", " ", decode_html(re.sub(r"<[^>]+>", " ", value))).strip()


def clean_venue(venue: str) -> str:
    return re.sub(r",?\s*\d{4}\s*$", "", venue).strip()


def absolute_scholar_url(href: str) -> str:
    href = decode_html(href).strip()
    if not href:
        return ""
    if href.startswith("http"):
        return href
    return f"https://scholar.google.com{href}"


def complete_authors(title: str, authors: str) -> str:
    for pattern, full in AUTHOR_OVERRIDES:
        if pattern.search(title):
            return full
    return authors


def parse_profile(html: str) -> list[dict[str, object]]:
    publications: list[dict[str, object]] = []
    seen: set[str] = set()
    for row in re.findall(r'<tr class="gsc_a_tr">([\s\S]*?)</tr>', html):
        title_match = re.search(
            r'<a href="([^"]*)" class="gsc_a_at">([\s\S]*?)</a>',
            row,
        )
        if not title_match:
            continue
        title = strip_tags(title_match.group(2))
        if not title or title in seen:
            continue
        seen.add(title)

        gray = [
            strip_tags(match)
            for match in re.findall(r'<div class="gs_gray">([\s\S]*?)</div>', row)
        ]
        cite_match = re.search(
            r'<a href="([^"]*)" class="gsc_a_ac[^"]*">([\s\S]*?)</a>',
            row,
        )
        year_match = re.search(
            r'class="gsc_a_y">[\s\S]*?class="gsc_a_h[^"]*">(\d{4})',
            row,
        )
        cited_by = 0
        cited_by_url = ""
        if cite_match:
            cited_by = int(strip_tags(cite_match.group(2)) or "0")
            cited_by_url = absolute_scholar_url(cite_match.group(1))

        publications.append(
            {
                "title": title,
                "authors": complete_authors(title, gray[0] if gray else "R Idnani"),
                "venue": clean_venue(gray[1] if len(gray) > 1 else ""),
                "year": int(year_match.group(1)) if year_match else 0,
                "citedBy": cited_by,
                "citedByUrl": cited_by_url,
                "scholarHref": absolute_scholar_url(title_match.group(1)),
            }
        )
    return publications


def fetch_profile() -> list[dict[str, object]]:
    collected: list[dict[str, object]] = []
    seen: set[str] = set()
    for start in range(0, 500, 100):
        request = urllib.request.Request(
            PROFILE_URL.format(start=start),
            headers=HEADERS,
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            if response.status != 200:
                break
            html = response.read().decode("utf-8", "replace")
        if "gsc_a_tr" not in html:
            break
        page = parse_profile(html)
        if not page:
            break
        for record in page:
            title = str(record["title"])
            if title in seen:
                continue
            seen.add(title)
            collected.append(record)
        if len(page) < 100:
            break
    return collected


def load_existing() -> dict[str, object] | None:
    if not SNAPSHOT_PATH.exists():
        return None
    return json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))


def same_publications(
    existing: dict[str, object] | None,
    publications: list[dict[str, object]],
) -> bool:
    if not existing:
        return False
    previous = existing.get("publications")
    return json.dumps(previous, sort_keys=True) == json.dumps(
        publications, sort_keys=True
    )


def write_snapshot(publications: list[dict[str, object]]) -> None:
    payload = {
        "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "publications": [{key: record[key] for key in RECORD_KEYS} for record in publications],
    }
    SNAPSHOT_PATH.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


def main() -> int:
    try:
        publications = fetch_profile()
    except Exception as error:  # noqa: BLE001 - report any network failure and keep the snapshot
        print(f"Google Scholar was unavailable: {error}", file=sys.stderr)
        return 2

    if not publications:
        print("Google Scholar returned no publications. Snapshot left unchanged.")
        return 2

    existing = load_existing()
    previous = existing.get("publications") if existing else None
    if isinstance(previous, list) and len(publications) < len(previous):
        print(
            "Refusing to replace "
            f"{len(previous)} saved publications with {len(publications)}."
        )
        return 2

    if same_publications(existing, publications):
        print(f"Citation counts unchanged ({len(publications)} publications).")
        return 0

    write_snapshot(publications)
    counts = ", ".join(
        f"{record['citedBy']} {record['title'][:48]}" for record in publications
    )
    print(f"Updated snapshot: {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
