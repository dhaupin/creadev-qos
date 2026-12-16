# Security Policy

Part of [Creadev](https://creadev.org).

## Supported versions

The latest 0.x release of `@creadev.org/qos` receives security fixes.

## Reporting a vulnerability

Email **security@creadev.org** with a minimal reproduction, the affected
version, and the impact. Do not open a public issue for an unpatched
vulnerability.

## Scope

This package provides retry, timeout, circuit-breaker, bulkhead, throttler,
fetch, and secure-request primitives. A failure that defeats a documented
guarantee (for example a retry storm, a queue that never drains, or a timeout
that never fires) is in scope. Misconfiguration by the caller is not a library
vulnerability.

## Recent hardening (0.3.4)

The 0.3.4 release bounds the bulkhead queue, caps concurrent half-open probes,
validates retry/timeout inputs, and recognises the standard reverse-proxy
protocol headers. Callers that relied on an unbounded queue should set
`maxQueue` explicitly and handle `BulkheadFullError`.
