# iOS & Android Security Resources

Curated, high-trust sources only. Knowledge in lessons is drawn from here, never from
unverified memory. Last reviewed: 2026-12-21.

## Knowledge — The canonical authority

- [OWASP Mobile Application Security (MAS) project](https://mas.owasp.org/)
  THE authority for mobile app security. Everything else orbits this. Free, open,
  maintained by the OWASP community. Use for: the definitive framework and checklists.
- [OWASP MASVS — Mobile App Security Verification Standard](https://mas.owasp.org/MASVS/)
  The *what*: the categories of security requirements (storage, crypto, auth, network,
  platform, code quality, resilience). This is our "map of the attack surface."
  Use for: knowing what to test and how to categorize a finding.
- [OWASP MASTG — Mobile App Security Testing Guide](https://mas.owasp.org/MASTG/)
  The *how*: concrete, step-by-step testing techniques and tool usage for iOS & Android.
  Use for: actual test procedures once you know what you're looking for.
- [OWASP MASTG Crackmes / UnCrackable Apps](https://mas.owasp.org/crackmes/)
  Official deliberately-hard reverse-engineering challenges (iOS & Android). Use for:
  practicing anti-tamper bypass, Frida hooking, and reversing — in a legal sandbox.

## Knowledge — Platform security models (primary vendor sources)

- [Apple Platform Security Guide](https://support.apple.com/guide/security/welcome/web)
  Apple's own description of Secure Enclave, sandbox, data protection, code signing.
  Use for: understanding what iOS actually guarantees (and what it doesn't).
- [Android Platform Security / Application Sandbox docs](https://source.android.com/docs/security)
  Google's own description of the Android sandbox, permissions, SELinux, Verified Boot.
  Use for: understanding Android's trust model and where apps can go wrong.

## Knowledge — Tooling (primary docs)

- [Frida](https://frida.re/docs/home/) — dynamic instrumentation: hook/alter a running
  app. The single most important dynamic-analysis tool for mobile. Use for: runtime
  tampering, bypassing checks, inspecting function calls.
- [Burp Suite docs](https://portswigger.net/burp/documentation) — intercepting proxy
  for the network/transport surface. Use for: reading and tampering with app↔API traffic.
- [jadx](https://github.com/skylot/jadx) — decompile Android APK → readable Java.
  Use for: static analysis and finding hardcoded secrets/logic.
- [objection](https://github.com/sensepost/objection) — Frida-powered "runtime mobile
  exploration" toolkit; many bypasses with no scripting. Use for: fast hands-on wins.

## Hands-on practice targets (deliberately vulnerable — legal to attack)

- [DIVA (Damn Insecure and Vulnerable App) — Android](https://github.com/payatu/diva-android)
  Classic beginner Android target; bite-sized challenges mapped to real vuln classes.
- [InsecureBankv2 — Android](https://github.com/dineshshetty/Android-InsecureBankv2)
  More realistic vulnerable banking app; client+server, good for end-to-end practice.
- [iGoat / OWASP iGoat-Swift — iOS](https://github.com/OWASP/iGoat-Swift)
  The iOS counterpart: learn-by-doing iOS vulnerabilities.
- [OWASP MAS Crackmes](https://mas.owasp.org/crackmes/) (listed above) — reversing track.

## Wisdom (Communities)

- [r/bugbounty](https://reddit.com/r/bugbounty) — active, practitioner-heavy. Use for:
  "is this worth reporting?", triage norms, mobile-specific advice.
- [HackerOne](https://hackerone.com/) & [Bugcrowd](https://bugcrowd.com/) — where real
  programs live. Read *disclosed* mobile reports to learn what real findings look like.
  Use for: calibrating what's valid, in-scope, and payable.
- [OWASP MAS GitHub discussions](https://github.com/OWASP/owasp-mastg) — ask the people
  who maintain the standard.

## Gaps (drives future research)
- A single up-to-date, beginner-friendly iOS *dynamic analysis* lab setup (iOS tooling
  changes fast with jailbreak availability) — needs a fresh search when we reach it.
- A current, reputable mobile-specific CTF platform list — search when we start CTF play.
