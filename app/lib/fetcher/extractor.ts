export interface ExtractedContent {
    title: string;
    content: string;
    textContent: string;
    excerpt: string;
    byline?: string;
    siteName?: string;
    publishedTime?: string;
}

export class ContentExtractor {

    /**
     * extracts main content from HTML string using lightweight regex.
     * Kept async for compatibility.
     */
    public static async extract(html: string, url: string): Promise<ExtractedContent> {
        // 1. Basic Metadata Extraction using Regex
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const title = titleMatch ? titleMatch[1].trim() : 'No Title';

        const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i);
        const excerpt = descMatch ? descMatch[1].trim() : '';

        const authorMatch = html.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["'][^>]*>/i);
        const byline = authorMatch ? authorMatch[1].trim() : undefined;

        // 2. Content Cleaning (Naive)
        // Remove scripts and styles
        let cleanHtml = html
            .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "")
            .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gim, "")
            .replace(/<!--[\s\S]*?-->/g, "");

        // 3. Text Extraction (Naive)
        // Identify body
        const bodyMatch = cleanHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        const bodyContent = bodyMatch ? bodyMatch[1] : cleanHtml;

        // Remove tags for text content
        let textContent = bodyContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        // Limit text content for preview
        if (textContent.length > 5000) {
            textContent = textContent.substring(0, 5000) + '...';
        }

        return {
            title,
            content: bodyContent,
            textContent,
            excerpt,
            byline,
            siteName: '',
            publishedTime: ''
        };
    }
}
