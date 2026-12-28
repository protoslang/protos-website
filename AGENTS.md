# Protos Website Agent Guidelines

## Repository purpose

`protoslang/protos-website` owns the public website implementation for
Protos. It is a companion repository, not the authority for Protos language
semantics or maintained canonical language documentation.

## Authority boundary

- `protoslang/protos` remains operational authority for formal Protos work
  and authoritative for language implementation, specification, maintained guide
  material, tutorials, examples, and design sources it owns.
- `protoslang/protos/spec` remains normative language and Standard Library
  authority.
- Canonical durable, non-normative Protos project records live in
  `protoslang/protos-project-docs:docs/project/**`.
- Website-local implementation, content presentation and deployment behavior
  remain owned by this repository.
- All Issues, including website-only work (WEBxxx), are managed in
  `protoslang/protos`. Do not open or track Issues in this repository.
- This repository may curate, render, index, style, navigate, and serve those
  sources. Canonical documentation is read at runtime, anonymously and
  read-only, from exact Git revisions of `protoslang/protos`; every served
  representation identifies the exact commit it was rendered from.
- Generated/materialized canonical Protos inputs must not be committed as a
  separately maintained content fork.
- Website work must not silently redefine Protos semantics.
- Formal Protos work coordinated from `protoslang/protos` must not be
  duplicated as an independent formal lifecycle here. When such work requires a
  durable project record, that record belongs in
  `protoslang/protos-project-docs`; website source, deployment evidence,
  and website-local documentation remain in this repository unless separately
  governed.

## Architecture

WEB016-B-C is the selected architecture. It supersedes the WEB001-B/F/G/H
Astro + Starlight static build, the Node-based build/production toolchain, the
NGINX/njs serving runtime, the website consumption of the VS Code TextMate
grammar, and the dual amd64/arm64 image publication. None of those remains a
supported or fallback production path.

- The website is one Protos Native Linux x86_64 process.
- The application is a Protos package (`package.toml`, `protos.lock`)
  with no external package dependencies. Source analysis is provided
  by the installed Protos Standard Library (I191).
- A RootActor owns application state and every resource capability: Network,
  Resolver, Timing, the confined Filesystem, an explicitly granted Clock used
  only for wall-clock requirements, TLS trust anchors, outbound request
  coordination, catalog snapshots, caches, D064 publications and fixed assets.
- HTTP is served by the Standard Library HTTP Host (`std:http/host`) with
  Workers created through the exported `Handler.makeHandler` factory. Routing
  and rendering are Worker-local; Workers never receive Network, Resolver,
  Filesystem, Timing or Clock.
- Actor communication uses ordinary transferable Protos data (Strings, Bytes,
  Arrays, Maps, ordinary records). Actor messages are never JSON-encoded, and no
  live resource, Closure, Future, TLS session, capability or resolved module
  reference is sent as message data.
- Source highlighting is native Protos highlighting through
  `std:source/highlight` from the installed Standard Library. The website
  maintains no Protos grammar and no TextMate/Shiki path.
- Standard Library API documentation (D064) is consumed from its independently
  published GHCR OCI artifact, selected by `protos-d064-publications.json` and
  verified by exact manifest and content SHA-256 digests. D064 provenance is
  never derived from the main documentation catalog revision.
- Strict revision and source provenance: documents are fetched only from exact
  admitted commit/tree/blob identities; no request can select a branch, tag,
  repository, URL or filesystem path.
- Production ingress is a private Traefik reverse proxy with external TLS
  termination. The application backend is never exposed as a public listener.
- The production image is Linux amd64 only, runs as a non-root user with
  read-only application files, contains no JVM and no Node process, and is
  built only from a verified Native distribution with explicit provenance
  (the locked official Protos release archive).
- The registry workflow may publish a full commit-SHA tag for discovery, but a
  mutable tag is never deployment authority; deployment consumes an immutable
  manifest digest.
- Registry publication uses only the repository-scoped ephemeral
  `GITHUB_TOKEN` with `packages: write`; no personal access token is stored.
- Each published container package must be anonymously readable before its
  publication job is considered successful.
- The public repository owns only portable build/serving/delivery behavior;
  routing, TLS, network names, host paths, credentials, and production
  orchestration remain private deployment concerns.
- No write authority from the website to `protoslang/protos`; upstream
  reads are anonymous and public.
- The runtime Filesystem grant is restricted to the prepared data directory.
- The website process never executes displayed or submitted source.
- The playground (WEB023) is a separate security/deployment boundary: its own
  image (`playground/`, `Dockerfile` target `playground`) and container, with
  no secrets and no outbound network. Each submitted program runs in a new
  `protos --restricted` process with time and output limits. `--restricted` is
  mandatory (without options, `protos` grants every host capability) but is
  not a sandbox: the container, under gVisor in production, is the isolation.
  The website must keep working when the playground is down.

## Branches and deployment

- `main` is the Protos-native website in production since 2026-12-23
  (WEB018). Website work and image publication happen here.
- `old` keeps the previous Astro/NGINX website for reference and emergency
  recovery only. Do not develop on it or merge it into `main`.
- The deployed website reads `protos-d064-publications.json` from `main` at
  runtime; `main` must always contain a valid copy.
- Deployment is a separate, manually authorized decision.

Approved delivery contract:

- The website runs an official Protos release (WEB021). The committed
  `protos-runtime.lock.json` selects its version, source revision and Native
  archive SHA-256. A runtime update requires a published Protos release.
- The `publish-image` workflow is authorized to download that exact release
  archive anonymously, verify it against the lock, construct the website and
  playground images and publish them to GHCR automatically after pushes, as the
  separate packages `ghcr.io/protoslang/protos-website` and
  `ghcr.io/protoslang/protos-website-playground`, each with its own digest. It
  does not build Protos. A playground failure must not block the website image.
- Automatic registry publication is not authorization for deployment. The
  immutable manifest digest is the only deployment authority; production
  operations (including mafalda) remain manual and separately authorized.
- Exact source provenance, Linux amd64, non-root execution, read-only
  application files, no JVM or Node, the repository-scoped `GITHUB_TOKEN`,
  anonymous registry readability and no write authority to
  `protoslang/protos` remain mandatory.

## Working rules

- Keep the repository clean before applying generated bootstrap/patch launchers.
- Do not repair unrelated caller state.
- Stage files explicitly; do not use `git add -A` in automated publication.
- Do not force-push.
- Commit messages are a single line: no body and no AI attribution trailers
  (no `Co-Authored-By`, "Generated with", or similar).
- Pin third-party GitHub Actions to immutable full commit SHAs.
- Keep dependency locks committed (`protos.lock`, `protos-runtime.lock.json`).
- Do not commit prepared data; it is generated.
- Treat `tmp` as repository-local scratch; it may be a symlink and must remain
  ignored.
- If implementation exposes a substantive new architecture, security, identity,
  compatibility, or authority decision, stop that slice and return to the Protos
  WEBxxx governance/approval process.

Live coordination for all website work is maintained in `protoslang/protos`
Issues, following the coordination rules of that repository. Durable decision
records remain in the repositories that own them.
