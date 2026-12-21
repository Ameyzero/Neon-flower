#!/usr/bin/env python3
"""
Inline shared assets into lesson/reference HTML so each file is self-contained
(works on a phone, in the in-app browser, and offline — where sibling asset
files and relative links do NOT load).

Single source of truth stays in assets/. Author HTML with marker pairs:

    <!-- build:css course.css quiz.css -->
    <!-- /build:css -->

    <!-- build:js quiz.js -->
    <!-- /build:js -->

build.py fills the region between each pair with the current asset contents.
Re-run after editing any asset. Idempotent.

Usage:
    python3 assets/build.py                 # build every .html under lessons/ and reference/
    python3 assets/build.py lessons/0001-foo.html [more.html ...]
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent   # workspace root
ASSETS = ROOT / "assets"

def load(names):
    return "\n".join((ASSETS / n).read_text(encoding="utf-8").rstrip() for n in names)

def fill(html, kind, wrap_open, wrap_close):
    pat = re.compile(
        r"(<!--\s*build:%s\s+([^>]*?)-->)(.*?)(<!--\s*/build:%s\s*-->)" % (kind, kind),
        re.DOTALL,
    )
    def repl(m):
        names = m.group(2).split()
        body = load(names)
        return "%s\n%s\n%s\n%s\n%s" % (m.group(1), wrap_open, body, wrap_close, m.group(4))
    return pat.sub(repl, html)

def build(path):
    html = path.read_text(encoding="utf-8")
    html = fill(html, "css", "<style>", "</style>")
    html = fill(html, "js", "<script>", "</script>")
    path.write_text(html, encoding="utf-8")
    print("built", path.relative_to(ROOT))

def main(argv):
    targets = [pathlib.Path(a) for a in argv[1:]]
    if not targets:
        targets = sorted((ROOT / "lessons").glob("*.html")) + \
                  sorted((ROOT / "reference").glob("*.html"))
    for t in targets:
        t = t if t.is_absolute() else (ROOT / t)
        if t.exists():
            build(t)
        else:
            print("skip (missing):", t, file=sys.stderr)

if __name__ == "__main__":
    main(sys.argv)
