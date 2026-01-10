
export interface ParsedQuery {
    term: string; // The cleaned search term for APIs
    must: string[]; // AND terms
    mustNot: string[]; // NOT terms
    should: string[]; // OR terms
    filters: {
        year?: string;
        type?: string;
        source?: string;
        author?: string;
        exactPhrases: string[];
    };
}

export class QueryParser {
    public static parse(query: string): ParsedQuery {
        const result: ParsedQuery = {
            term: '',
            must: [],
            mustNot: [],
            should: [],
            filters: {
                exactPhrases: []
            }
        };

        // ... existing logic ...
        // we need to fully reimplement the logic since I am replacing the file,
        // or use MultiReplace which is risky if I don't follow logic perfectly.
        // I will rewrite the class to be robust and include the helpers.

        let remainingQuery = query;

        // 1. Extract Exact Phrases ("...")
        const phraseRegex = /"([^"]+)"/g;
        let match;
        while ((match = phraseRegex.exec(query)) !== null) {
            result.filters.exactPhrases.push(match[1]);
            remainingQuery = remainingQuery.replace(match[0], '');
        }

        // 2. Extract Filters (key:value)
        const filterRegex = /\b(year|type|source|author):(\S+)/gi;
        while ((match = filterRegex.exec(remainingQuery)) !== null) {
            const key = match[1].toLowerCase();
            const value = match[2];

            if (key === 'year') result.filters.year = value;
            else if (key === 'type') result.filters.type = value;
            else if (key === 'source') result.filters.source = value;
            else if (key === 'author') result.filters.author = value;

            remainingQuery = remainingQuery.replace(match[0], '');
        }

        // 3. Extract Boolean Operators
        const tokens = remainingQuery.split(/\s+/).filter(t => t.trim());
        const cleanTerms: string[] = [];

        for (let i = 0; i < tokens.length; i++) {
            let token = tokens[i];

            if (token === 'AND' && i + 1 < tokens.length) continue;
            if (token === 'OR' && i + 1 < tokens.length) {
                result.should.push(tokens[i + 1]);
                i++;
                continue;
            }
            if (token === 'NOT' && i + 1 < tokens.length) {
                result.mustNot.push(tokens[i + 1]);
                i++;
                continue;
            }
            if (token.startsWith('-')) {
                result.mustNot.push(token.substring(1));
                continue;
            }
            if (token.startsWith('+')) {
                result.must.push(token.substring(1));
                cleanTerms.push(token.substring(1));
                continue;
            }
            cleanTerms.push(token);
        }

        // Reconstruct term
        result.term = cleanTerms.join(' ');

        return result;
    }
}
