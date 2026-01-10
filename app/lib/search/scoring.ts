
import { Document } from '@/app/types';
import { ParsedQuery } from './query-parser';

export class ScoringEngine {
    private query: ParsedQuery;

    constructor(query: ParsedQuery) {
        this.query = query;
    }

    public scoreAndFilter(documents: Document[]): Document[] {
        return documents
            .filter(doc => this.matchesFilters(doc))
            .map(doc => {
                // Create a new object with score property (requires extending Document type locally or casting)
                // For now, we'll attach it dynamically or rely on sorting externally if we can't mutate.
                // Best approach: Return a wrapper or rely on the fact JS objects are dynamic, 
                // but for TS we might need an intersection type.
                // The API route expects Document[], so we will just attach it if we can, or return as is but sorted?
                // Actually, the API route does `(b.score || 0)` so it expects the property to exist on the object effectively.
                const score = this.calculateScore(doc);
                return { ...doc, score };
            });
    }

    private matchesFilters(doc: Document): boolean {
        const { filters, mustNot } = this.query;

        // 1. Exclude forbidden terms (NOT)
        const text = (doc.title + ' ' + doc.description + ' ' + doc.author).toLowerCase();
        for (const term of mustNot) {
            if (text.includes(term.toLowerCase())) return false;
        }

        // 2. Strict Year Filter
        if (filters.year && doc.year !== filters.year) return false;

        // 3. Strict Type/Source/Author filters
        if (filters.type && doc.type !== filters.type) return false;
        if (filters.source && doc.source !== filters.source) return false;
        if (filters.author && !doc.author.toLowerCase().includes(filters.author.toLowerCase())) return false;

        return true;
    }

    private calculateScore(doc: Document): number {
        let score = 0;
        const { term, should, filters } = this.query;
        const lowerTitle = doc.title.toLowerCase();
        const lowerDesc = (doc.description || '').toLowerCase();

        // Base Relevance (Term)
        if (term) {
            const keywords = term.toLowerCase().split(/\s+/).filter(k => k.length > 2);
            for (const word of keywords) {
                if (lowerTitle.includes(word)) score += 10;
                if (lowerDesc.includes(word)) score += 5;
            }
        }

        // Exact Phrases
        for (const phrase of filters.exactPhrases) {
            const p = phrase.toLowerCase();
            if (lowerTitle.includes(p)) score += 20;
            else if (lowerDesc.includes(p)) score += 10;
        }

        // Should (OR) - Bonus points
        for (const word of should) {
            if (lowerTitle.includes(word.toLowerCase())) score += 5;
        }

        // Quality Signals
        if (doc.citationCount) score += Math.log10(doc.citationCount + 1) * 2;
        if (doc.downloadUrl) score += 5;
        if (doc.doi) score += 3;

        // Recency Bonus
        const currentYear = new Date().getFullYear();
        const docYear = parseInt(doc.year || '0');
        if (docYear === currentYear) score += 5;
        else if (docYear >= currentYear - 3) score += 2;

        return score;
    }
}
