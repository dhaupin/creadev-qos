# Timeouts

## `withTimeout(operation, options?)`

Races an operation against a timer. On timeout the returned promise rejects
with `options.message`, or `Operation timed out after <ms>ms` by default.

| Option | Default | Description |
|---|---|---|
| `ms` | `30000` | Timeout in milliseconds |
| `message` | generated | Rejection message |

The timer is cleared when the operation settles first. `withTimeout` does not
cancel the operation; the underlying promise continues to run. For cancellable
work, use `fetchWithTimeout` or `qosFetch`, or pass an `AbortSignal`.

```typescript
const data = await withTimeout(() => load(), { ms: 5000 });
```

## `timeoutSignal(ms)`

Returns an `AbortSignal` that aborts after `ms`. It uses `AbortSignal.timeout`
when available; otherwise it creates an `AbortController` and unrefs the
fallback timer so the timer does not pin a Node.js process.

```typescript
await fetch(url, { signal: timeoutSignal(5000) });
```

## `fetchWithTimeout(url, options?)`

Wraps `fetch` with a timeout and forwards a caller-supplied signal.

| Option | Default | Description |
|---|---|---|
| `timeoutMs` | `30000` | Abort the request after this long |
| `signal` | none | Caller signal; aborting it aborts the request |

`fetchWithTimeout` uses its own `AbortController` for the request, aborts it on
the timeout, and removes the caller listener and timer in `finally`. An already
aborted caller signal aborts immediately.

```typescript
const controller = new AbortController();
const res = await fetchWithTimeout(url, {
  timeoutMs: 10_000,
  signal: controller.signal,
});
```

`withTimeout` rejects the wrapper; `fetchWithTimeout` aborts the request. Use
the latter when the request should stop consuming resources.

## Input validation

`timeoutSignal`, `withTimeout`, and `fetchWithTimeout` throw `RangeError` for
a negative or non-finite timeout instead of scheduling an immediate or
never-firing timer.
