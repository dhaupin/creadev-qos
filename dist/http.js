/**
 * ============================================================================
 * HTTP Utilities
 * ============================================================================
 *
 * PURPOSE:
 * Generic HTTP request utilities for Node.js / edge runtimes.
 * Detects protocol, handles redirects, etc.
 *
 * USAGE:
 * ```typescript
 * import { isSecureRequest } from '@creadev.org/qos/http';
 *
 * const secure = isSecureRequest(request.headers);
 * ```
 *
 * ============================================================================
 */
const PROTOCOL_HEADERS = [
    'CF-Visitor',
    'X-Forwarded-Proto',
    'X-Forwarded-Scheme',
    'X-Scheme',
];
/**
 * Check if original request was HTTPS.
 * Accepts Headers object or plain record of header name -> value.
 *
 * Trust boundary: these headers are client-controlled unless a proxy
 * overwrites them. Do not use this for authorization without that guarantee.
 */
export function isSecureRequest(headers) {
    const getHeader = (name) => {
        if (headers instanceof Headers) {
            return headers.get(name);
        }
        const key = Object.keys(headers).find(k => k.toLowerCase() === name.toLowerCase());
        return key ? headers[key] || null : null;
    };
    for (const headerName of PROTOCOL_HEADERS) {
        const value = getHeader(headerName);
        if (value) {
            if (headerName === 'CF-Visitor') {
                try {
                    return JSON.parse(value).scheme === 'https';
                }
                catch {
                    continue;
                }
            }
            return value.toLowerCase() === 'https';
        }
    }
    return false;
}
