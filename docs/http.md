# `isSecureRequest`

Reports whether a request arrived over HTTPS according to common proxy
headers.

```typescript
import { isSecureRequest } from '@creadev.org/qos';

const secure = isSecureRequest(request.headers);
```

The function checks these headers in order and returns on the first present
one:

1. `CF-Visitor` — parsed as JSON; `{"scheme":"https"}` is secure. Malformed
   JSON falls through to the next header.
2. `X-Forwarded-Proto`
3. `X-Forwarded-Scheme`
4. `X-Scheme`

For `CF-Visitor` the `scheme` value is compared to the literal `https`. For the
other headers the value is lowercased and compared to `https`. A `Headers`
object or a plain record is accepted; record keys are matched
case-insensitively. If no header is present, the result is `false`.

## Trust boundary

These headers are client-controlled unless a trusted proxy overwrites or strips
them. Use `isSecureRequest` for hints such as HSTS or a secure-cookie decision,
not for authentication or authorization. A caller can send
`X-Forwarded-Proto: https` directly to a server that does not sit behind a
proxy.

If the runtime exposes the request URL, prefer its protocol
(`new URL(request.url).protocol === 'https:'`). `isSecureRequest` is a fallback
for runtimes where only headers are available.

## Multi-value headers

The comparison is exact: `X-Forwarded-Proto: https,http` returns `false`.
Normalize comma-separated values at the proxy, or check the first token before
calling this helper.

## Recognised headers

`isSecureRequest` checks `CF-Visitor`, `Forwarded` (`proto=`), and
`X-Forwarded-Proto`/`X-Forwarded-Scheme`/`X-Scheme`, then the legacy
`X-Forwarded-Ssl` and `Front-End-Https` (`on`/`1`/`https`). These headers are
client-controlled unless a proxy overwrites them.
