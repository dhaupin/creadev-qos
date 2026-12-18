/**
 * ============================================================================
 * Bulkhead - Concurrency isolation
 * ============================================================================
 *
 * Limits concurrent executions, queues excess calls.
 * Useful for protecting APIs from overwhelming.
 */
export interface BulkheadOptions {
    /** Max concurrent executions (default: 10) */
    concurrency?: number;
    /** Max queued calls before rejecting (default: 1000; 0 disables queueing) */
    maxQueue?: number;
}
export declare class BulkheadFullError extends Error {
    readonly queued: number;
    constructor(queued: number);
}
export interface BulkheadStats {
    running: number;
    queued: number;
    uptime: number;
}
/**
 * Bulkhead class - Concurrency limiting
 */
export declare class Bulkhead {
    private options;
    private running;
    private queue;
    private startTime;
    constructor(options?: BulkheadOptions);
    /** Check if at capacity */
    isFull(): boolean;
    /** Execute function, respecting concurrency limit */
    run<T>(fn: () => Promise<T>): Promise<T>;
    private drain;
    /** Get current stats */
    getStatus(): BulkheadStats;
}
/**
 * Create a bulkhead instance
 */
export declare function createBulkhead(options?: BulkheadOptions): Bulkhead;
