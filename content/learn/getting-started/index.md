---
title: "Try Protos"
description: Current first-run instructions from the Protos main branch.
---

# Try Protos

The [official first-run instructions](/docs/document/docs/guide/00-try-protos.md)
are maintained in `protoslang/protos/main` and displayed directly by this
website's live documentation reader. The [first-program walkthrough](/docs/document/docs/guide/first-program.md)
is also sourced from current `main`.

For a current Linux installation, follow the official Native Image installer in
the canonical first-run guide. The installed native runtime requires no JDK or
Maven.

The same installer can install the Portable JVM distribution, but only when you
request it with `--portable`. It requires the exact external GraalVM reported by
`--inspect --portable`, both to install and to run Protos; the installer never
installs Java. See the [Portable JVM instructions](/docs/document/docs/guide/00-try-protos.md#option-3-portable-posixjvm-distribution)
for installation, switching, rollback and removal. Do not use historical static
release instructions.

The website does not install software or independently publish a release.
Published binaries and checksums come from
[GitHub Releases](https://github.com/protoslang/protos/releases).
