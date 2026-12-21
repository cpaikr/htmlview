# Implementation plan

- Updated: 2026-12-21
- Target: standalone v1.0.0. Historical v0.1.0 remains immutable.

## Goal

Deliver a browser-neutral CLI that turns an explicitly granted local HTML tree
into a byte-faithful loopback URL and, on request, provides a separate human
review surface whose comments reach one agent as durable structured feedback.
When that agent edits the selected entry HTML or a bounded linked resource
loaded by the review, the live review refreshes its own instrumented
representation automatically so the human can continue the feedback loop
without a manual reload.

## Current state

PR #14 is retired. The migration incorporates #16, including monotonic
ownership contention deadlines and completion of acquired lock writes.
The npm channel is retired for new versions. Follow [release operations](docs/RELEASING.md)
to certify all four tagged archives before promotion. GitHub Releases records
published versions and checksums.

## TOON v4 migration

Issue #12 updated the encoder and fixtures to 4.4.0. The
[CLI contract](docs/CLI.md#logical-result-model) covers the reader upgrade.
The documented feedback example shrank from 503 bytes to 406 (451 with the
old escape pass on v4). The v4 decoder preserved all 15,000 generated
hostile samples. Empty home output was identical. The missing-entry error
now prints a literal colon.

The migration passed 160 encoder and 404 decoder fixtures, browser feedback
parity and installed-package checks on macOS and Node 22 Linux. The upgrade
removed [the TOON decoder advisory](https://github.com/advisories/GHSA-p95v-992w-h6c3).

The required audit also exposed 52 existing findings. A separate commit
updates the lint and test tools, locks patched transitive dependencies and
pins the Effect packages to beta.107. This keeps the `effect/unstable/cli`
and Vitest 4 interfaces. Effect now embeds the configuration parsers, so
the build checks three bundled packages and the notices retain the parser
credits. The CLI enables only the four original built-ins to stay
non-interactive. The frozen install, full audit, CLI tests and external
Browser Use validation passed.

## Next action

The local candidate passed external Browser Use, Node 22 Linux, audit and
the four standalone lifecycle checks (macOS arm64 and Rosetta x64, Linux
arm64 and amd64 in Docker). CI retains tagged builds as `standalone`.
Verify the tagged bytes separately and record consumer evidence in release notes.

[PR #17](https://github.com/cpaikr/htmlview/pull/17) passed local
`pnpm run check`. Independent review led to cleanup and activation fixes.
The initial [CodeRabbit request](https://github.com/cpaikr/htmlview/pull/17#issuecomment-7912897780)
hit the included review limit. Confirm material coverage before merging.
