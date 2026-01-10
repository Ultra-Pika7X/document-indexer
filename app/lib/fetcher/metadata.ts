
export interface AcademicMetadata {
    doi?: string;
    pdfUrl?: string;
    publicationDate?: string;
    journal?: string;
    issn?: string;
    isbn?: string;
    keywords: string[];
    authors: string[];
    citationCount?: number;
}

export class MetadataParser {

    public static parse(html: string): AcademicMetadata {
        // We can use a simple regex approach here to avoid overhead of parsing DOM again if performance is key,
        // OR we can use JSDOM if we expect complexity. 
        // Since we likely already have text/HTML, Regex is fast for meta tags.

        // DC = Dublin Core, citation_ = Google Scholar / Highwire Press

        const metaTags = this.extractMetaTags(html);

        return {
            doi: this.findMeta(metaTags, ['citation_doi', 'dc.identifier', 'doi']),
            pdfUrl: this.findMeta(metaTags, ['citation_pdf_url']),
            publicationDate: this.findMeta(metaTags, ['citation_publication_date', 'dc.date', 'article:published_time']),
            journal: this.findMeta(metaTags, ['citation_journal_title', 'dc.source']),
            issn: this.findMeta(metaTags, ['citation_issn']),
            isbn: this.findMeta(metaTags, ['citation_isbn']),
            keywords: this.findKeywords(metaTags),
            authors: this.findAuthors(metaTags),
        };
    }

    private static extractMetaTags(html: string): Map<string, string> {
        const map = new Map<string, string>();
        const regex = /<meta[^>]+name=["']([^"']+)["'][^>]+content=["']([^"']+)["'][^>]*>/gi;
        let match;
        while ((match = regex.exec(html)) !== null) {
            map.set(match[1].toLowerCase(), match[2]);
        }
        // Also check property="" (Open Graph)
        const ogRegex = /<meta[^>]+property=["']([^"']+)["'][^>]+content=["']([^"']+)["'][^>]*>/gi;
        while ((match = ogRegex.exec(html)) !== null) {
            map.set(match[1].toLowerCase(), match[2]);
        }
        return map;
    }

    private static findMeta(tags: Map<string, string>, keys: string[]): string | undefined {
        for (const key of keys) {
            const val = tags.get(key.toLowerCase());
            if (val) return val;
        }
        return undefined;
    }

    private static findAuthors(tags: Map<string, string>): string[] {
        // This simple map doesn't handle multiple tags with same name well (it overwrites).
        // For authors, we might need a different extraction strategy if we need ALL authors.
        // But for now, let's just look for single author field or comma separated.
        const author = this.findMeta(tags, ['citation_author', 'dc.creator', 'author']);
        return author ? [author] : [];
    }

    private static findKeywords(tags: Map<string, string>): string[] {
        const kw = this.findMeta(tags, ['citation_keywords', 'dc.subject', 'keywords']);
        return kw ? kw.split(',').map(s => s.trim()) : [];
    }
}
