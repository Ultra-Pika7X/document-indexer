import { NextRequest, NextResponse } from 'next/server';
import { Document, SourceType, CategoryType, SearchResult, DocumentType } from '@/app/types';
import { QueryParser } from '@/app/lib/search/query-parser';
import { ScoringEngine } from '@/app/lib/search/scoring';

// ==================== ACADEMIC SOURCES ====================

// CORE API - Open Access Research Papers
async function searchCORE(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(query)}&limit=15`,
            {
                headers: { 'Accept': 'application/json' },
                next: { revalidate: 60 }
            }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const results = data.results || [];

        return results.map((work: any) => ({
            id: `core-${work.id}`,
            title: work.title || 'Unknown Title',
            author: work.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
            description: work.abstract?.substring(0, 500) || '',
            abstract: work.abstract,
            source: 'core' as SourceType,
            type: 'paper' as const,
            category: 'academic' as CategoryType,
            accessType: work.fullTextUrls?.length > 0 ? 'full' : 'metadata-only',
            year: work.publishedDate?.substring(0, 4),
            language: work.language?.code,
            downloadUrl: work.downloadUrl || work.fullTextUrls?.[0],
            previewUrl: work.sourceFulltextUrls?.[0] || `https://core.ac.uk/works/${work.id}`,
            doi: work.doi,
            subjects: work.subjects?.slice(0, 5) || [],
            publisher: work.publisher,
            journal: work.journalTitle,
        }));
    } catch (error) {
        console.error('CORE search error:', error);
        return [];
    }
}

// Semantic Scholar API
async function searchSemanticScholar(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=15&fields=paperId,title,abstract,authors,year,citationCount,openAccessPdf,externalIds,venue,publicationTypes`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const papers = data.data || [];

        return papers.map((paper: any) => ({
            id: `semantic-${paper.paperId}`,
            title: paper.title || 'Unknown Title',
            author: paper.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
            description: paper.abstract?.substring(0, 500) || '',
            abstract: paper.abstract,
            source: 'semantic' as SourceType,
            type: (paper.publicationTypes?.includes('JournalArticle') ? 'article' : 'paper') as DocumentType,
            category: 'academic' as CategoryType,
            accessType: paper.openAccessPdf?.url ? 'full' : 'preview',
            year: paper.year?.toString(),
            downloadUrl: paper.openAccessPdf?.url,
            previewUrl: `https://www.semanticscholar.org/paper/${paper.paperId}`,
            doi: paper.externalIds?.DOI,
            citationCount: paper.citationCount,
            venue: paper.venue,
        }));
    } catch (error) {
        console.error('Semantic Scholar search error:', error);
        return [];
    }
}

// OpenAlex API
async function searchOpenAlex(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per_page=15&mailto=docuhunt@research.app`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const works = data.results || [];

        return works.map((work: any) => ({
            id: `openalex-${work.id?.split('/').pop()}`,
            title: work.title || 'Unknown Title',
            author: work.authorships?.map((a: any) => a.author?.display_name).filter(Boolean).join(', ') || 'Unknown Author',
            description: work.abstract_inverted_index ?
                Object.keys(work.abstract_inverted_index).slice(0, 50).join(' ') + '...' : '',
            source: 'openalex' as SourceType,
            type: (work.type === 'article' ? 'article' : 'paper') as DocumentType,
            category: 'academic' as CategoryType,
            accessType: work.open_access?.is_oa ? 'full' : 'preview',
            year: work.publication_year?.toString(),
            downloadUrl: work.open_access?.oa_url,
            previewUrl: work.doi ? `https://doi.org/${work.doi}` : work.id,
            doi: work.doi,
            citationCount: work.cited_by_count,
            publisher: work.primary_location?.source?.display_name,
            journal: work.primary_location?.source?.display_name,
        }));
    } catch (error) {
        console.error('OpenAlex search error:', error);
        return [];
    }
}

// arXiv API
async function searchArxiv(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=15`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const text = await response.text();
        const entries: Document[] = [];

        // Parse XML manually (simplified)
        const entryMatches = text.match(/<entry>([\s\S]*?)<\/entry>/g) || [];

        for (const entry of entryMatches) {
            const getId = (s: string) => s.match(/<id>(.*?)<\/id>/)?.[1] || '';
            const getTitle = (s: string) => s.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/\s+/g, ' ').trim() || '';
            const getSummary = (s: string) => s.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.replace(/\s+/g, ' ').trim() || '';
            const getAuthors = (s: string) => {
                const authors = s.match(/<name>(.*?)<\/name>/g) || [];
                return authors.map(a => a.replace(/<\/?name>/g, '')).join(', ');
            };
            const getPublished = (s: string) => s.match(/<published>(.*?)<\/published>/)?.[1] || '';
            const getPdfLink = (s: string) => {
                const pdfMatch = s.match(/<link[^>]*title="pdf"[^>]*href="([^"]+)"/);
                return pdfMatch?.[1] || '';
            };
            const getCategories = (s: string) => {
                const cats = s.match(/term="([^"]+)"/g) || [];
                return cats.map(c => c.replace(/term="|"/g, '')).slice(0, 5);
            };

            const id = getId(entry);
            const arxivId = id.split('/abs/').pop() || id;

            entries.push({
                id: `arxiv-${arxivId}`,
                title: getTitle(entry),
                author: getAuthors(entry),
                description: getSummary(entry).substring(0, 500),
                abstract: getSummary(entry),
                source: 'arxiv' as SourceType,
                type: 'preprint',
                category: 'academic' as CategoryType,
                accessType: 'full',
                year: getPublished(entry).substring(0, 4),
                downloadUrl: getPdfLink(entry) || `https://arxiv.org/pdf/${arxivId}`,
                previewUrl: `https://arxiv.org/abs/${arxivId}`,
                subjects: getCategories(entry),
            });
        }

        return entries;
    } catch (error) {
        console.error('arXiv search error:', error);
        return [];
    }
}

// PubMed API
async function searchPubMed(query: string): Promise<Document[]> {
    try {
        // First search for IDs
        const searchResponse = await fetch(
            `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=15&retmode=json`,
            { next: { revalidate: 60 } }
        );

        if (!searchResponse.ok) return [];

        const searchData = await searchResponse.json();
        const ids = searchData.esearchresult?.idlist || [];

        if (ids.length === 0) return [];

        // Fetch details for IDs
        const summaryResponse = await fetch(
            `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`,
            { next: { revalidate: 60 } }
        );

        if (!summaryResponse.ok) return [];

        const summaryData = await summaryResponse.json();
        const results = summaryData.result || {};

        return ids.map((id: string) => {
            const item = results[id];
            if (!item) return null;

            return {
                id: `pubmed-${id}`,
                title: item.title || 'Unknown Title',
                author: item.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
                description: item.sorttitle || '',
                source: 'pubmed' as SourceType,
                type: 'article' as const,
                category: 'academic' as CategoryType,
                accessType: 'preview' as const,
                year: item.pubdate?.substring(0, 4),
                previewUrl: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
                journal: item.fulljournalname || item.source,
                doi: item.elocationid?.replace('doi: ', ''),
            };
        }).filter(Boolean) as Document[];
    } catch (error) {
        console.error('PubMed search error:', error);
        return [];
    }
}

// CrossRef API
async function searchCrossRef(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=15&mailto=docuhunt@research.app`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const items = data.message?.items || [];

        return items.map((item: any) => ({
            id: `crossref-${item.DOI?.replace(/\//g, '-')}`,
            title: item.title?.[0] || 'Unknown Title',
            author: item.author?.map((a: any) => `${a.given || ''} ${a.family || ''}`).join(', ') || 'Unknown Author',
            description: item.abstract?.replace(/<[^>]*>/g, '')?.substring(0, 500) || '',
            source: 'crossref' as SourceType,
            type: (item.type === 'journal-article' ? 'article' : 'paper') as DocumentType,
            category: 'academic' as CategoryType,
            accessType: item.link?.[0]?.content_type === 'application/pdf' ? 'full' : 'preview',
            year: item.published?.['date-parts']?.[0]?.[0]?.toString(),
            downloadUrl: item.link?.find((l: any) => l['content-type'] === 'application/pdf')?.URL,
            previewUrl: item.URL || `https://doi.org/${item.DOI}`,
            doi: item.DOI,
            publisher: item.publisher,
            journal: item['container-title']?.[0],
            citationCount: item['is-referenced-by-count'],
        }));
    } catch (error) {
        console.error('CrossRef search error:', error);
        return [];
    }
}

// ==================== LIBRARY SOURCES ====================

// Internet Archive API
async function searchInternetArchive(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}+AND+mediatype:(texts)&fl=identifier,title,creator,description,year,language,subject,downloads&sort=downloads+desc&rows=15&output=json`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const docs = data.response?.docs || [];

        return docs.map((doc: any) => ({
            id: `ia-${doc.identifier}`,
            title: doc.title || 'Unknown Title',
            author: Array.isArray(doc.creator) ? doc.creator.join(', ') : doc.creator || 'Unknown Author',
            description: doc.description ? (Array.isArray(doc.description) ? doc.description[0] : doc.description) : '',
            coverImage: `https://archive.org/services/img/${doc.identifier}`,
            source: 'archive' as SourceType,
            type: 'pdf' as const,
            category: 'library' as CategoryType,
            accessType: 'full' as const,
            year: doc.year?.toString(),
            language: Array.isArray(doc.language) ? doc.language[0] : doc.language,
            downloadUrl: `https://archive.org/download/${doc.identifier}`,
            previewUrl: `https://archive.org/details/${doc.identifier}`,
            subjects: Array.isArray(doc.subject) ? doc.subject.slice(0, 5) : doc.subject ? [doc.subject] : [],
        }));
    } catch (error) {
        console.error('Internet Archive search error:', error);
        return [];
    }
}

// Open Library API
async function searchOpenLibrary(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=15`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const docs = data.docs || [];

        return docs.map((doc: any) => ({
            id: `ol-${doc.key}`,
            title: doc.title || 'Unknown Title',
            author: doc.author_name?.join(', ') || 'Unknown Author',
            description: doc.first_sentence?.join(' ') || '',
            coverImage: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : undefined,
            source: 'openlibrary' as SourceType,
            type: 'book' as const,
            category: 'library' as CategoryType,
            accessType: doc.has_fulltext ? 'full' : 'preview',
            year: doc.first_publish_year?.toString(),
            language: doc.language?.[0],
            previewUrl: `https://openlibrary.org${doc.key}`,
            downloadUrl: doc.ia?.[0] ? `https://archive.org/details/${doc.ia[0]}` : undefined,
            pageCount: doc.number_of_pages_median,
            isbn: doc.isbn?.[0],
            publisher: doc.publisher?.[0],
            subjects: doc.subject?.slice(0, 5) || [],
        }));
    } catch (error) {
        console.error('Open Library search error:', error);
        return [];
    }
}

// Project Gutenberg (via Gutendex API)
async function searchGutenberg(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://gutendex.com/books/?search=${encodeURIComponent(query)}`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const books = data.results || [];

        return books.slice(0, 15).map((book: any) => {
            const formats = book.formats || {};
            const downloadUrl = formats['application/epub+zip'] ||
                formats['application/pdf'] ||
                formats['text/plain; charset=utf-8'] ||
                formats['text/html'];

            const type = formats['application/epub+zip'] ? 'epub' :
                formats['application/pdf'] ? 'pdf' :
                    formats['text/plain; charset=utf-8'] ? 'txt' : 'html';

            return {
                id: `pg-${book.id}`,
                title: book.title || 'Unknown Title',
                author: book.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
                description: book.subjects?.join(', ') || '',
                coverImage: book.formats?.['image/jpeg'],
                source: 'gutenberg' as SourceType,
                type: type as any,
                category: 'library' as CategoryType,
                accessType: 'full' as const,
                language: book.languages?.[0],
                downloadUrl,
                previewUrl: `https://www.gutenberg.org/ebooks/${book.id}`,
                subjects: book.subjects?.slice(0, 5) || [],
            };
        });
    } catch (error) {
        console.error('Project Gutenberg search error:', error);
        return [];
    }
}

// Google Books API
async function searchGoogleBooks(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=15&printType=books`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const items = data.items || [];

        return items.map((item: any) => {
            const info = item.volumeInfo || {};
            const accessInfo = item.accessInfo || {};

            return {
                id: `gb-${item.id}`,
                title: info.title || 'Unknown Title',
                author: info.authors?.join(', ') || 'Unknown Author',
                description: info.description || '',
                coverImage: info.imageLinks?.thumbnail?.replace('http:', 'https:'),
                source: 'google' as SourceType,
                type: 'book' as const,
                category: 'library' as CategoryType,
                accessType: accessInfo.pdf?.isAvailable ? 'full' : 'preview',
                year: info.publishedDate?.substring(0, 4),
                language: info.language,
                previewUrl: info.previewLink,
                downloadUrl: accessInfo.pdf?.isAvailable ? accessInfo.pdf.acsTokenLink : undefined,
                pageCount: info.pageCount,
                isbn: info.industryIdentifiers?.find((i: any) => i.type === 'ISBN_13')?.identifier,
                publisher: info.publisher,
                subjects: info.categories?.slice(0, 5) || [],
            };
        });
    } catch (error) {
        console.error('Google Books search error:', error);
        return [];
    }
}

// ==================== OPEN ACCESS SOURCES ====================

// DOAB (Directory of Open Access Books)
async function searchDOAB(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://directory.doabooks.org/rest/search?query=${encodeURIComponent(query)}&expand=metadata`,
            {
                headers: { 'Accept': 'application/json' },
                next: { revalidate: 60 }
            }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const items = Array.isArray(data) ? data : data.items || [];

        return items.slice(0, 15).map((item: any) => {
            const metadata = item.metadata || [];
            const getMetadata = (key: string) => metadata.find((m: any) => m.key === key)?.value || '';

            return {
                id: `doab-${item.id || item.handle}`,
                title: getMetadata('dc.title') || item.name || 'Unknown Title',
                author: getMetadata('dc.contributor.author') || 'Unknown Author',
                description: getMetadata('dc.description.abstract') || '',
                source: 'doab' as SourceType,
                type: 'book' as const,
                category: 'academic' as CategoryType,
                accessType: 'full' as const,
                year: getMetadata('dc.date.issued')?.substring(0, 4),
                language: getMetadata('dc.language.iso'),
                previewUrl: item.handle ? `https://directory.doabooks.org/handle/${item.handle}` : undefined,
                publisher: getMetadata('dc.publisher'),
                isbn: getMetadata('dc.identifier.isbn'),
            };
        });
    } catch (error) {
        console.error('DOAB search error:', error);
        return [];
    }
}

// DOAJ (Directory of Open Access Journals)
async function searchDOAJ(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://doaj.org/api/search/articles/${encodeURIComponent(query)}?pageSize=15`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const results = data.results || [];

        return results.map((result: any) => {
            const bibjson = result.bibjson || {};

            return {
                id: `doaj-${result.id}`,
                title: bibjson.title || 'Unknown Title',
                author: bibjson.author?.map((a: any) => a.name).join(', ') || 'Unknown Author',
                description: bibjson.abstract || '',
                abstract: bibjson.abstract,
                source: 'doaj' as SourceType,
                type: 'article' as const,
                category: 'academic' as CategoryType,
                accessType: 'full' as const,
                year: bibjson.year?.toString(),
                language: bibjson.journal?.language?.[0],
                downloadUrl: bibjson.link?.find((l: any) => l.type === 'fulltext')?.url,
                previewUrl: bibjson.link?.[0]?.url || `https://doaj.org/article/${result.id}`,
                journal: bibjson.journal?.title,
                subjects: bibjson.subject?.map((s: any) => s.term).slice(0, 5) || bibjson.keywords?.slice(0, 5) || [],
            };
        });
    } catch (error) {
        console.error('DOAJ search error:', error);
        return [];
    }
}

// Europeana API
async function searchEuropeana(query: string): Promise<Document[]> {
    try {
        // Using the free Europeana API (limited without key)
        const response = await fetch(
            `https://api.europeana.eu/record/v2/search.json?query=${encodeURIComponent(query)}&rows=15&profile=standard&wskey=api2demo`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const items = data.items || [];

        return items.map((item: any) => ({
            id: `europeana-${item.id?.replace(/\//g, '-')}`,
            title: item.title?.[0] || 'Unknown Title',
            author: item.dcCreator?.[0] || 'Unknown Creator',
            description: item.dcDescription?.[0] || '',
            coverImage: item.edmPreview?.[0],
            source: 'europeana' as SourceType,
            type: (item.type === 'TEXT' ? 'book' : 'paper') as DocumentType,
            category: 'archive' as CategoryType,
            accessType: item.rights?.[0]?.includes('open') ? 'full' : 'preview',
            year: item.year?.[0],
            language: item.dcLanguage?.[0],
            previewUrl: item.guid || `https://www.europeana.eu/item${item.id}`,
            downloadUrl: item.edmIsShownBy?.[0],
            subjects: item.dcSubject?.slice(0, 5) || [],
            publisher: item.dataProvider?.[0],
        }));
    } catch (error) {
        console.error('Europeana search error:', error);
        return [];
    }
}

// HathiTrust API
async function searchHathiTrust(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://catalog.hathitrust.org/api/volumes/brief/json/title/${encodeURIComponent(query)}`,
            { next: { revalidate: 60 } }
        );

        if (!response.ok) return [];

        const data = await response.json();
        const records = Object.values(data.records || {}).slice(0, 15);

        return records.map((record: any) => {
            const items = record.items || [];
            const firstItem = items[0] || {};

            return {
                id: `hathi-${record.recordURL?.split('/').pop() || record.id}`,
                title: record.titles?.[0] || 'Unknown Title',
                author: record.authors?.join(', ') || 'Unknown Author',
                description: '',
                source: 'hathitrust' as SourceType,
                type: 'book' as const,
                category: 'library' as CategoryType,
                accessType: firstItem.usRightsString?.includes('Full view') ? 'full' : 'preview',
                year: record.publishDates?.[0],
                previewUrl: record.recordURL || `https://catalog.hathitrust.org/Record/${record.id}`,
                downloadUrl: firstItem.itemURL,
                isbn: record.isbns?.[0],
                publisher: record.publishers?.[0],
            };
        }) as Document[];
    } catch (error) {
        console.error('HathiTrust search error:', error);
        return [];
    }
}

// Standard Ebooks
async function searchStandardEbooks(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://standardebooks.org/opds/all`,
            { next: { revalidate: 3600 } } // Cache for 1 hour as it's the full catalog
        );

        if (!response.ok) return [];

        const text = await response.text();
        const results: Document[] = [];

        // Parse OPDS feed and filter by query
        const entryMatches = text.match(/<entry>([\s\S]*?)<\/entry>/g) || [];
        const queryLower = query.toLowerCase();

        for (const entry of entryMatches) {
            const title = entry.match(/<title>(.*?)<\/title>/)?.[1] || '';
            const author = entry.match(/<name>(.*?)<\/name>/)?.[1] || '';

            if (!title.toLowerCase().includes(queryLower) &&
                !author.toLowerCase().includes(queryLower)) continue;

            const id = entry.match(/<id>(.*?)<\/id>/)?.[1] || '';
            const summary = entry.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1] || '';
            const epubLink = entry.match(/href="([^"]+\.epub)"/)?.[1] || '';
            const coverLink = entry.match(/href="([^"]+cover[^"]*\.jpg)"/)?.[1] || '';

            results.push({
                id: `se-${id.split('/').pop()}`,
                title,
                author,
                description: summary.replace(/<[^>]*>/g, '').substring(0, 300),
                coverImage: coverLink.startsWith('http') ? coverLink : `https://standardebooks.org${coverLink}`,
                source: 'standardebooks' as SourceType,
                type: 'epub' as const,
                category: 'library' as CategoryType,
                accessType: 'full' as const,
                downloadUrl: epubLink.startsWith('http') ? epubLink : `https://standardebooks.org${epubLink}`,
                previewUrl: `https://standardebooks.org/ebooks/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            });

            if (results.length >= 10) break;
        }

        return results;
    } catch (error) {
        console.error('Standard Ebooks search error:', error);
        return [];
    }
}

// ==================== MAIN HANDLER ====================

const ALL_SOURCES = [
    'archive', 'openlibrary', 'gutenberg', 'google',
    'core', 'semantic', 'openalex', 'arxiv', 'pubmed', 'crossref',
    'doab', 'doaj', 'europeana', 'hathitrust', 'standardebooks'
];

const sourceSearchFunctions: Record<string, (query: string) => Promise<Document[]>> = {
    archive: searchInternetArchive,
    openlibrary: searchOpenLibrary,
    gutenberg: searchGutenberg,
    google: searchGoogleBooks,
    core: searchCORE,
    semantic: searchSemanticScholar,
    openalex: searchOpenAlex,
    arxiv: searchArxiv,
    pubmed: searchPubMed,
    crossref: searchCrossRef,
    doab: searchDOAB,
    doaj: searchDOAJ,
    europeana: searchEuropeana,
    hathitrust: searchHathiTrust,
    standardebooks: searchStandardEbooks,
};


export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const queryParam = searchParams.get('q');
    const sourcesParam = searchParams.get('sources');

    if (!queryParam) {
        return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    const parsedQuery = QueryParser.parse(queryParam);
    const query = parsedQuery.term; // Use main term for source searches

    const sources = sourcesParam
        ? sourcesParam.split(',').filter(s => ALL_SOURCES.includes(s))
        : ALL_SOURCES;

    // Execute all source searches in parallel
    const searchPromises = sources.map(source => {
        const searchFn = sourceSearchFunctions[source];
        if (!searchFn) return Promise.resolve([]);

        return searchFn(query).catch(error => {
            console.error(`Error searching ${source}:`, error);
            return [];
        });
    });

    const results = await Promise.all(searchPromises);
    let allDocuments = results.flat();

    // Apply scoring
    const scoringEngine = new ScoringEngine(parsedQuery);
    allDocuments = scoringEngine.scoreAndFilter(allDocuments);

    // Sort by score (descending)
    allDocuments.sort((a, b) => (b.score || 0) - (a.score || 0));

    // The previous sorting logic is now replaced by scoring, but we can keep it as a secondary sort if scores are equal
    // For simplicity, we'll rely primarily on the new scoring.
    // If scores are equal, we can fall back to the old sorting criteria.
    allDocuments.sort((a, b) => {
        const scoreDiff = (b.score || 0) - (a.score || 0);
        if (scoreDiff !== 0) return scoreDiff;

        // Secondary sort if scores are equal
        if (a.coverImage && !b.coverImage) return -1;
        if (!a.coverImage && b.coverImage) return 1;

        if (a.citationCount && b.citationCount) {
            return b.citationCount - a.citationCount;
        }
        if (a.citationCount && !b.citationCount) return -1;
        if (!a.citationCount && b.citationCount) return 1;

        if (a.year && b.year) return parseInt(b.year) - parseInt(a.year);
        return 0;
    });


    return NextResponse.json({
        documents: allDocuments,
        totalResults: allDocuments.length,
        query: queryParam, // Return original query param
        sources,
        sourceStats: sources.reduce((acc, source, index) => {
            acc[source] = results[index]?.length || 0;
            return acc;
        }, {} as Record<string, number>),
    });
}
