# Mission established: mobile bug bounty / CTF, from a security-beginner baseline

Established on 2026-12-21 via mission interview. The learner's goal is finding real,
reportable/CTF-winnable vulnerabilities in **both** iOS and Android apps, driven by bug
bounty payouts and CTF wins — not app development or defense as the primary end.

Prior knowledge: **new to security** overall. Do not assume web pentesting experience,
assembly, reverse-engineering, or OS internals. Foundations and mental models must precede
tooling and exploitation. Stated learning style: concepts first, reinforced immediately
with hands-on exercises.

## Implications for future sessions
- Start hands-on on **Android** (cheaper, more open, emulator-friendly) before iOS, even
  though both matter long-term. See [[MISSION.md]].
- Teach the "client device is hostile / trust boundary" idea early and repeatedly — it is
  the load-bearing concept for everything in bug hunting. (Covered in Lesson 0001.)
- Every tooling lesson must carry the ethics/scope guardrail (practice apps, CTF, authorized
  programs only).
- Next ZPD step after 0001: unpacking and reading an app package (static analysis entry),
  since it's the concrete first skill and needs no exotic setup.
