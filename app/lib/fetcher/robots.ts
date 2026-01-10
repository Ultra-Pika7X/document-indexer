
interface RobotsRule {
    userAgent: string;
    allow: string[];
    disallow: string[];
    crawlDelay?: number;
}

export class RobotsParser {
    private rules: RobotsRule[] = [];
    private sitemaps: string[] = [];
    private host: string;

    constructor(host: string, robotsTxtContent: string) {
        this.host = host;
        this.parse(robotsTxtContent);
    }

    private parse(content: string) {
        const lines = content.split('\n');
        let currentAgent = '*';
        let currentRule: RobotsRule | null = null;

        for (let line of lines) {
            // Remove comments
            line = line.split('#')[0].trim();
            if (!line) continue;

            const [field, ...valueParts] = line.split(':');
            const value = valueParts.join(':').trim();
            const lowerField = field.toLowerCase().trim();

            if (lowerField === 'user-agent') {
                // If we were building a rule, push it
                if (currentRule) {
                    this.rules.push(currentRule);
                }

                currentAgent = value;
                currentRule = {
                    userAgent: currentAgent,
                    allow: [],
                    disallow: []
                };
            } else if (lowerField === 'allow' && currentRule) {
                currentRule.allow.push(value);
            } else if (lowerField === 'disallow' && currentRule) {
                currentRule.disallow.push(value);
            } else if (lowerField === 'sitemap') {
                this.sitemaps.push(value);
            } else if (lowerField === 'crawl-delay' && currentRule) {
                currentRule.crawlDelay = parseInt(value, 10);
            }
        }

        // Push the last rule
        if (currentRule) {
            this.rules.push(currentRule);
        }
    }

    public isAllowed(path: string, userAgent: string = '*'): boolean {
        const rules = this.getMatchingRules(userAgent);

        // Default to allowed if no rules
        if (rules.length === 0) return true;

        // Check rules in order: specifics override generals usually, but standard robots.txt logic 
        // often takes the first matching User-Agent block. 
        // We will follow the standard: Find the most specific user agent block.

        for (const rule of rules) {
            // Check Disallows first
            for (const pattern of rule.disallow) {
                if (this.matches(path, pattern)) {
                    // If explicitly disallowed, check if there's a more specific Allow
                    // Standard robots.txt: Allow directives can override Disallow if longer match
                    const allowMatch = rule.allow.find(allowPattern =>
                        this.matches(path, allowPattern) && allowPattern.length >= pattern.length
                    );

                    if (allowMatch) return true;
                    return false;
                }
            }
        }

        return true;
    }

    private getMatchingRules(userAgent: string): RobotsRule[] {
        // Find exact match first
        const exactMatch = this.rules.filter(r => r.userAgent.toLowerCase() === userAgent.toLowerCase());
        if (exactMatch.length > 0) return exactMatch;

        // Fallback to wildcard
        return this.rules.filter(r => r.userAgent === '*');
    }

    private matches(path: string, pattern: string): boolean {
        // Simple wildcard support: * matches anything
        // Standard robots.txt pattern matching
        if (pattern.length === 0) return false; // Empty disallow means allow all

        // Regex escape, but allow * as .* and end of string handling
        const regexPattern = pattern
            .replace(/[.+?^${}()|[\]\\]/g, '\\$&') // Escape regex chars except *
            .replace(/\*/g, '.*');

        return new RegExp(`^${regexPattern}`).test(path);
    }

    public getCrawlDelay(userAgent: string = '*'): number | undefined {
        const rules = this.getMatchingRules(userAgent);
        return rules.length > 0 ? rules[0].crawlDelay : undefined;
    }
}

export async function fetchRobotsTxt(domain: string): Promise<RobotsParser> {
    try {
        const url = new URL(domain);
        const robotsUrl = `${url.protocol}//${url.host}/robots.txt`;
        const response = await fetch(robotsUrl, { next: { revalidate: 3600 } }); // Cache for 1 hour

        if (!response.ok) {
            // If 404, assume allowed
            return new RobotsParser(url.host, '');
        }

        const content = await response.text();
        return new RobotsParser(url.host, content);
    } catch (error) {
        console.error(`Failed to fetch robots.txt for ${domain}`, error);
        // Fail safe: assume allowed or disallowed? strict mode -> disassemble
        // But for a research engine, if we can't reach robots.txt, we usually assume allow but tread carefully.
        // Let's return empty parser (allow all) but log error.
        try {
            return new RobotsParser(new URL(domain).host, '');
        } catch {
            return new RobotsParser(domain, '');
        }
    }
}
