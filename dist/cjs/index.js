"use strict";
/**
 * @creadev.org/qos
 *
 * Quality of Service utilities - retry, timeout, circuit breaker.
 *
 * EXAMPLES:
 * ```typescript
 * import { withRetry, CircuitBreaker, withTimeout } from '@creadev.org/qos';
 *
 * // Retry with backoff
 * const result = await withRetry(fetchData(), { retries: 3 });
 *
 * // Circuit breaker
 * const breaker = new CircuitBreaker({ failureThreshold: 5 });
 * await breaker.execute(() => apiCall());
 *
 * // Timeout
 * const result = await withTimeout(fetchData(), { ms: 5000 });
 * ```
 *
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.qosFetch = exports.createBulkhead = exports.BulkheadFullError = exports.Bulkhead = exports.createThrottler = exports.Throttler = exports.isSecureRequest = exports.fetchWithTimeout = exports.timeoutSignal = exports.withTimeout = exports.calculateDelay = exports.CircuitBreaker = exports.retryable = exports.withRetry = void 0;
var retry_js_1 = require("./retry.js");
Object.defineProperty(exports, "withRetry", { enumerable: true, get: function () { return retry_js_1.withRetry; } });
Object.defineProperty(exports, "retryable", { enumerable: true, get: function () { return retry_js_1.retryable; } });
Object.defineProperty(exports, "CircuitBreaker", { enumerable: true, get: function () { return retry_js_1.CircuitBreaker; } });
Object.defineProperty(exports, "calculateDelay", { enumerable: true, get: function () { return retry_js_1.calculateDelay; } });
var timeout_js_1 = require("./timeout.js");
Object.defineProperty(exports, "withTimeout", { enumerable: true, get: function () { return timeout_js_1.withTimeout; } });
Object.defineProperty(exports, "timeoutSignal", { enumerable: true, get: function () { return timeout_js_1.timeoutSignal; } });
Object.defineProperty(exports, "fetchWithTimeout", { enumerable: true, get: function () { return timeout_js_1.fetchWithTimeout; } });
var http_js_1 = require("./http.js");
Object.defineProperty(exports, "isSecureRequest", { enumerable: true, get: function () { return http_js_1.isSecureRequest; } });
// NEW from vant: Throttler
var throttler_js_1 = require("./throttler.js");
Object.defineProperty(exports, "Throttler", { enumerable: true, get: function () { return throttler_js_1.Throttler; } });
Object.defineProperty(exports, "createThrottler", { enumerable: true, get: function () { return throttler_js_1.createThrottler; } });
// NEW from vant: Bulkhead
var bulkhead_js_1 = require("./bulkhead.js");
Object.defineProperty(exports, "Bulkhead", { enumerable: true, get: function () { return bulkhead_js_1.Bulkhead; } });
Object.defineProperty(exports, "BulkheadFullError", { enumerable: true, get: function () { return bulkhead_js_1.BulkheadFullError; } });
Object.defineProperty(exports, "createBulkhead", { enumerable: true, get: function () { return bulkhead_js_1.createBulkhead; } });
// NEW: qosFetch - combined retry + timeout for fetch
var qos_fetch_js_1 = require("./qos-fetch.js");
Object.defineProperty(exports, "qosFetch", { enumerable: true, get: function () { return qos_fetch_js_1.qosFetch; } });
