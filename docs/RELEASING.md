# Standalone releases

The maintainer owns version preparation, certification, promotion and recovery.
Keep package.json private. Update its version and README together in a reviewed
PR. The changelog ends at v0.1.0. Use GitHub release notes thereafter.

1. Run `pnpm install --frozen-lockfile`, `pnpm run check`, `pnpm audit`,
   `pnpm run validate:browser-use` (external Chrome connection),
   `pnpm run validate:package:linux` (Docker) and `git diff --check`.
   Exercise `bash scripts/standalone.sh ../assets` with a fresh destination.
   When changing Node, refresh scripts/targets from the matching official
   SHASUMS256.txt. Inspect both macOS binaries with `otool -l` for the
   minimum deployment target and both Linux binaries for required glibc
   symbol versions. Update README prerequisites accordingly.
2. After exact main SHA CI succeeds, tag that SHA with v plus the package
   version and push only that new tag. Check tag CI and its head SHA.
   Download with `gh run download RUN_ID -n standalone -D ../tagged`.
3. Verify `(cd ../tagged && shasum -a 256 -c SHA256SUMS)`. On every platform
   in scripts/targets run `bash validation/package/standalone.sh ../tagged 1.0.0`
   using the release version. Check target selection, raw serving, review,
   refresh, feedback, cleanup, reinstall and rejected corruption. Record native
   and translated environments separately. Never rebuild for promotion.
4. With publication authorization, create a draft with
   `gh release create TAG ../tagged/* --verify-tag --draft --generate-notes`.
   Add evidence and migration notes, verify downloaded draft bytes and publish
   with `gh release edit TAG --draft=false`. Download anonymously, compare all
   digests and repeat the README and consumer checks. Checksums detect corruption
   but cannot authenticate a compromised release account.

Stop on any discrepancy. Record the affected tag, assets and failed check.
Recover transient transfer failures from the retained identical bytes before
publication. Never move tags or overwrite published assets. Use a new version
for corrections.
