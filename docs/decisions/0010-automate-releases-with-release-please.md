# ADR 0010: Distribute standalone archives through GitHub Releases

- Status: Amended 2026-12-21
- Supersedes the registry portion of [ADR 0005](0005-use-node-typescript-pnpm-and-the-npm-registry.md).

The 0.1.0 Release Please and npm workflow required a consumer runtime and
separate registry publication. Starting with 1.0.0, a reviewed private package
owns the version. CI builds from immutable tags and the maintainer promotes
the exact certified archives through GitHub Releases. Shipping Node increases
download size and makes runtime security updates a release responsibility.
Keep browser control external. See [release operations](../RELEASING.md).
