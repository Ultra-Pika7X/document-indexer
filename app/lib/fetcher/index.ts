import { fetchRobotsTxt, RobotsParser } from './robots';
import { rateLimiter } from './ratelimit';
import { ContentExtractor, ExtractedContent } from './extractor';
import { MetadataParser, AcademicMetadata } from './metadata';

export interface FetchResult {
    url: string;
    status: number;
    content: ExtractedContent | null;
    metadata: AcademicMetadata | null;
    rawHtml?: string; // Optional: keep raw HTML if needed
    accessStatus: 'open' | 'restricted' | 'blocked' | 'error';
    error?: string;
}

export class SmartFetcher {
    private static robotsCache: Map<string, RobotsParser> = new Map();

    /**
     * Fetches the content of a URL respecting robots.txt and rate limits.
     * Then extracts content and metadata.
     */
    public static async fetch(url: string, userAgent: string = 'DocuHunt-Bot/1.0'): Promise<FetchResult> {
        const targetUrl = new URL(url);
        const domain = targetUrl.host;

        try {
            // 1. Check Robots.txt
            let robots = this.robotsCache.get(domain);
            if (!robots) {
                robots = await fetchRobotsTxt(domain);
                this.robotsCache.set(domain, robots);
            }

            const isAllowed = robots.isAllowed(targetUrl.pathname, userAgent);
            if (!isAllowed) {
                return {
                    url,
                    status: 403,
                    content: null,
                    metadata: null,
                    accessStatus: 'blocked',
                    error: 'Blocked by robots.txt'
                };
            }

            // 2. Check Rate Limits
            const crawlDelay = robots.getCrawlDelay(userAgent);
            await rateLimiter.wait(domain, crawlDelay);

            // 3. Perform Fetch
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

            const response = await fetch(url, {
                headers: {
                    'User-Agent': userAgent,
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf;q=0.8,*/*;q=0.8'
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                return {
                    url,
                    status: response.status,
                    content: null,
                    metadata: null,
                    accessStatus: 'error',
                    error: `HTTP ${response.status}`
                };
            }

            const contentType = response.headers.get('content-type') || '';
            const text = await response.text();

            // 4. Extract Content & Metadata
            // If it's HTML, process it. If it's PDF, we'd need a PDF parser (out of scope for now, handled by client/other lib)
            if (contentType.includes('text/html')) {
                const extracted = await ContentExtractor.extract(text, url);
                const metadata = MetadataParser.parse(text);

                // Detect Access Status (Naive heuristic)
                // If content length is very small but page size is large, or specific keywords exist
                let accessStatus: 'open' | 'restricted' = 'open';
                if (extracted.textContent.length < 500 && text.length > 5000) {
                    // Possible Wall
                    accessStatus = 'restricted';
                }

                return {
                    url,
                    status: response.status,
                    content: extracted,
                    metadata: metadata,
                    accessStatus: accessStatus,
                    rawHtml: text // Keep raw HTML for HTML content
                };
            }

            // Non-HTML content (return as raw text container for now)
            return {
                url,
                status: response.status,
                content: {
                    title: url.split('/').pop() || 'Untitled',
                    content: '',
                    textContent: text.substring(0, 1000), // Preview
                    excerpt: '',
                },
                metadata: null,
                accessStatus: 'open'
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            return {
                url,
                status: 0,
                content: null,
                metadata: null,
                accessStatus: 'error',
                error: errorMessage
            };
        }
    }
}
