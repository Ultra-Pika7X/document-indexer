
export class RateLimiter {
    private static instance: RateLimiter;
    private lastRequestTime: Map<string, number> = new Map();

    // Default delay between requests to the same domain (ms)
    private readonly DEFAULT_DELAY = 1000;

    private constructor() { }

    public static getInstance(): RateLimiter {
        if (!RateLimiter.instance) {
            RateLimiter.instance = new RateLimiter();
        }
        return RateLimiter.instance;
    }

    /**
     * Waits for the appropriate amount of time before allowing a request to the domain.
     * @param domain The domain to check rate limits for
     * @param crawlDelay Optional specific delay from robots.txt (in seconds)
     */
    public async wait(domain: string, crawlDelay?: number): Promise<void> {
        const now = Date.now();
        const lastTime = this.lastRequestTime.get(domain) || 0;

        // Calculate required delay in ms
        // If crawlDelay is provided (from robots.txt), use it (converted to ms)
        // Otherwise use default 1s delay
        const requiredDelay = crawlDelay ? crawlDelay * 1000 : this.DEFAULT_DELAY;

        const timeSinceLastRequest = now - lastTime;

        if (timeSinceLastRequest < requiredDelay) {
            const waitTime = requiredDelay - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }

        this.lastRequestTime.set(domain, Date.now());
    }

    /**
     * Resets the rate limiter for a specific domain (mostly for testing)
     */
    public reset(domain: string) {
        this.lastRequestTime.delete(domain);
    }
}

// Export a singleton helper
export const rateLimiter = RateLimiter.getInstance();
