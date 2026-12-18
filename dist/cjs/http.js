"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSecureRequest = isSecureRequest;
const PROTOCOL_HEADERS = [
    'CF-Visitor',
    'Forwarded',
    'X-Forwarded-Proto',
    'X-Forwarded-Scheme',
    'X-Scheme',
    'X-Forwarded-Ssl',
    'Front-End-Https',
];
/**
 * Check if original request was HTTPS.
 * Accepts Headers object or plain record of header name -> value.
 *
 * Trust boundary: these headers are client-controlled unless a proxy
 * overwrites them. Do not use this for authorization without that guarantee.
 */
function isSecureRequest(headers) {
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
            if (headerName === 'Forwarded') {
                const first = value.split(',')[0];
                const proto = first.split(';').map((p) => p.trim()).find((p) => /^proto=/i.test(p));
                if (!proto)
                    continue;
                return proto.slice(6).replace(/^"|"$/g, '').toLowerCase() === 'https';
            }
            if (headerName === 'X-Forwarded-Ssl' || headerName === 'Front-End-Https') {
                return ['on', '1', 'https'].includes(value.toLowerCase());
            }
            return value.toLowerCase() === 'https';
        }
    }
    return false;
}
