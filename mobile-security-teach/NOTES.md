# Teaching Notes

## Learner profile (from mission interview, 2026-12-21)
- Goal: bug bounty / CTF payouts & wins on mobile.
- Background: **new to security** — do not assume web pentest, assembly, or OS internals.
- Platforms: iOS and Android, both — but start hands-on on Android (cheaper/easier).
- Style: concepts first, then immediate hands-on reinforcement.

## Teaching preferences
- Concepts first, short lessons, then a hands-on win. Keep working-memory load low.
- Always answer "where is the bug / why does this matter for a hunter" — mission-grounded.

## Ethics guardrail (keep in every lesson)
- Only test: apps we own, deliberately-vulnerable practice apps, CTF targets, or apps in
  an authorized bug bounty program's defined scope. Flag this whenever tooling appears.

## Workspace
- Workspace root: /home/user/Neon-flower/mobile-security-teach/ (kept OUT of the
  neon-flower repo's source so we don't pollute it).

## Curriculum arc (tentative — revise as learning records accumulate)
1. [done] The mobile attack surface — the map (where bugs live). ← Lesson 0001
2. Why the device is hostile territory: the client-side trust boundary (deepen).
3. Anatomy of an app package: APK vs IPA, how to open and read one (static analysis #1).
4. Lab setup: Android emulator + jadx + Burp (first hands-on).
5. Local data storage bugs (easiest real findings) — DIVA challenges.
6. Network/transport: intercepting traffic, TLS & cert pinning.
7. Platform/IPC: exported components, deep links, URL schemes.
8. Intro to Frida: your first runtime hook.
9. The backend API surface (where the money usually is).
10. iOS-specific model + first iOS hands-on.
11. Reading real disclosed reports; writing a valid report.

## Open threads
- Decide Android-first hands-on device: emulator vs cheap physical rooted device.
