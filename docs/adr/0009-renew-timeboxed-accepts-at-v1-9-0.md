# 0009 — Renew the time-boxed accepts at v1.9.0 and upgrade Alpine packages in the image

**Status**: Accepted
**Date**: 2026-12-12
**Deciders**: Gioxx (maintainer), 2026-12-12; Claude listed as drafter, not decider

## Context

Two time-boxed accepts ran out on 2026-12-07 without a recorded re-review:

- **ADR 0006** (Proposed, never accepted): 26 Go findings in the `tsc` binary
  of TypeScript 7's native compiler (Go stdlib go1.26.4, golang.org/x/text
  v0.38.0), build-time only. The v1.9.0 scan
  (compliance/sbom/v1.9.0.vulns.json) reports the same 26 plus 6 newer Go
  advisories (GO-2026-6859, -7037, -7039, -7049, -7051, -7052), 32 in total,
  all in the same binary. TypeScript 7.0.2 is still the latest stable release;
  7.1 is at release candidate. The npm audit and the grype scan report no
  other finding in the source tree.
- **ADR 0007** (Accepted): CVE-2025-60876 in busybox, matched in the container
  image. The `wget` applet and `ssl_client` are removed from the image, so the
  vulnerable code cannot run. Alpine has no fixed busybox for it yet.

The pre-release scan of the container image
(ghcr.io/buildbandits/tools-collection:main, Alpine 3.24.4) also found two
new findings that Alpine has already fixed but `nginx:alpine` does not carry
yet: CVE-2026-140044 (busybox, fixed in 1.37.0-r32) and CVE-2026-4738 (zlib,
fixed in 1.4-r0). Neither is reachable in the image: the first needs BusyBox
httpd from `busybox-extras`, which the image lacks; the second is in zlib's
`infback9` contrib code, which the library does not build.

## Decision

1. Renew both accepts — the Go findings in the TypeScript 7 compiler (ADR
   0006, now 32 findings) and CVE-2025-60876 (ADR 0007) — until the next
   release or **2027-03-12**, whichever comes first. The Go findings close
   when a TypeScript release built with a fixed Go toolchain is bumped; the
   busybox finding closes when Alpine ships a fixed package.
2. The container image runs `apk upgrade --no-cache` on top of `nginx:alpine`,
   so Alpine security fixes reach the image without waiting for the upstream
   rebuild. This fixes CVE-2026-140044 and CVE-2026-4738.
3. A re-review that is due is part of the release checklist: a release is not
   tagged while an accept in the register is past its date.

## Alternatives considered

- **Move to TypeScript 7.1 RC** to pick up a newer Go toolchain — a
  pre-release compiler in CI for a finding that never ships. Rejected; revisit
  when 7.1 is stable.
- **Go back to TypeScript 6 (JavaScript compiler)** — removes the Go binary
  but drops the native type-checker the project adopted in v1.7.0. Rejected.
- **Let the accepts lapse silently** — what happened twice (ADR 0002 in
  September, ADR 0006/0007 in December). Rejected: point 3 makes the
  re-review a release gate.

## Consequences

- Scanners keep reporting the Go findings and CVE-2025-60876 until upstream
  fixes land; the register records why each one is accepted.
- `apk upgrade` makes the image content depend on the Alpine repository at
  build time, not only on the base image digest. Every build is scanned and
  carries a provenance attestation, so the result stays traceable.
- Re-review is due at the next release or 2027-03-12 at the latest.
