# Lessons must be self-contained HTML (mobile-app viewing constraint)

Discovered 2026-12-21: the learner reviews lessons on their phone through the Claude app's
in-app browser. A lesson opened there cannot load sibling asset files (external CSS/JS) or
resolve relative cross-file links — it renders as unstyled plain text with a non-functional
quiz (confirmed by a screenshot of Lesson 0001 showing default Times font and a collapsed
callout).

## Implication for all future sessions
- Every lesson/reference HTML MUST inline its styles and scripts (be self-contained).
- Keep the single source of truth in `assets/` and inline via `assets/build.py` using the
  `<!-- build:css ... -->` / `<!-- build:js ... -->` markers. Author with markers, run the
  build, then send the built file. See [[NOTES.md]] "Build workflow".
- Do not rely on cross-file navigation links working in the sent/mobile view; they are a
  convenience for when the whole folder is opened in a desktop browser.
