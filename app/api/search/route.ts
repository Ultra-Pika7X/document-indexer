import { NextRequest, NextResponse } from 'next/server';
import { Document } from '@/app/types';

// Internet Archive API
async function searchInternetArchive(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}+AND+mediatype:(texts)&fl=identifier,title,creator,description,year,language,subject,downloads&sort=downloads+desc&rows=20&output=json`,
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
            source: 'archive' as const,
            type: 'pdf' as const,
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
            `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`,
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
            source: 'openlibrary' as const,
            type: 'book' as const,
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

        return books.map((book: any) => {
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
                source: 'gutenberg' as const,
                type: type as any,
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

// Google Books API (public, no API key needed for basic search)
async function searchGoogleBooks(query: string): Promise<Document[]> {
    try {
        const response = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&printType=books`,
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
                source: 'google' as const,
                type: 'book' as const,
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

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const sources = searchParams.get('sources')?.split(',') || ['archive', 'openlibrary', 'gutenberg', 'google'];

    if (!query) {
        return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    const searchPromises: Promise<Document[]>[] = [];

    if (sources.includes('archive')) {
        searchPromises.push(searchInternetArchive(query));
    }
    if (sources.includes('openlibrary')) {
        searchPromises.push(searchOpenLibrary(query));
    }
    if (sources.includes('gutenberg')) {
        searchPromises.push(searchGutenberg(query));
    }
    if (sources.includes('google')) {
        searchPromises.push(searchGoogleBooks(query));
    }

    const results = await Promise.all(searchPromises);
    const allDocuments = results.flat();

    // Sort by having a cover image first, then by year
    allDocuments.sort((a, b) => {
        if (a.coverImage && !b.coverImage) return -1;
        if (!a.coverImage && b.coverImage) return 1;
        if (a.year && b.year) return parseInt(b.year) - parseInt(a.year);
        return 0;
    });

    return NextResponse.json({
        documents: allDocuments,
        totalResults: allDocuments.length,
        query,
        sources,
    });
}
