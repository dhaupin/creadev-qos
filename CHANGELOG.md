# Changelog

All notable changes to `@creadev.org/qos` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- ESM and CommonJS entrypoints resolve every relative module; the package now ships a `dist/cjs` build with matching declarations.
- The published tarball excludes `src/`, tests, CI workflows, and repo-only config.

### Changed

- Development tooling is on Vitest 5.1.2 and TypeScript 7.1.2; CI uses Node 26 LTS and current GitHub Actions.

## [0.3.4] - 2026-12-16

### Added

- `Bulkhead` accepts `maxQueue` (default 1000; `0` disables queueing) and rejects excess calls with `BulkheadFullError`, exported from the package root with a `queued` field.
- `CircuitBreaker` accepts `halfOpenMaxCalls` (default 1) to cap concurrent half-open probes.
- `isSecureRequest` reads `Forwarded` (`proto=`), `X-Forwarded-Ssl`, and `Front-End-Https`.
- 9 regression tests covering the changes below.

### Fixed

- `withRetry` throws `RangeError` for negative/fractional `retries` or a non-finite/negative delay or multiplier instead of throwing `undefined`.
- `timeoutSignal`, `withTimeout`, and `fetchWithTimeout` reject negative or non-finite timeouts.

### Changed

- `CHANGELOG.md` is now published with the package.

## [0.3.3] - 2026-12-16

### Fixed

- `qosFetch` retries retryable HTTP statuses for idempotent methods, requires `retryUnsafeMethods` for POST/PATCH, returns the last response when the retry budget is exhausted, and accepts the `timeout` alias.
- `fetchWithTimeout` preserves a caller-supplied `AbortSignal`; `timeoutSignal` unrefs its fallback timer.
- `CircuitBreaker` admits probes in half-open until `successThreshold` successes close it.
- `Bulkhead` drains its queue (fixing a queue deadlock) and validates `concurrency`.
- `Throttler` uses a unique key per wrapper and prunes expired keys.
- `isSecureRequest` matches proxy headers case-insensitively and documents the trust boundary.

### Added

- Documentation lane under `docs/`.

## [0.3.2] - 2026-12-16

### Added

- `qosFetch` export.

## [0.3.1] - 2026-12-16

### Added

- `qos-fetch` export.

### Fixed

- Validate the npm token before publishing.

## [0.1.0] - 2026-12-14

### Added

- Initial release: retry, timeout, throttler, bulkhead, circuit breaker, and secure-request primitives.

[Unreleased]: https://github.com/dhaupin/creadev-qos/compare/v0.3.4...HEAD
[0.3.4]: https://github.com/dhaupin/creadev-qos/compare/v0.3.3...v0.3.4
[0.3.3]: https://github.com/dhaupin/creadev-qos/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/dhaupin/creadev-qos/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/dhaupin/creadev-qos/compare/v0.1.0...v0.3.1
[0.1.0]: https://github.com/dhaupin/creadev-qos/releases/tag/v0.1.0
