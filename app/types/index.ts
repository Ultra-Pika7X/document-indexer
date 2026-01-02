export interface Document {
    id: string;
    title: string;
    author: string;
    description: string;
    coverImage?: string;
    source: 'archive' | 'openlibrary' | 'gutenberg' | 'google' | 'libgen';
    type: 'pdf' | 'epub' | 'txt' | 'html' | 'book' | 'paper';
    year?: string;
    language?: string;
    downloadUrl?: string;
    previewUrl?: string;
    pageCount?: number;
    fileSize?: string;
    subjects?: string[];
    isbn?: string;
    publisher?: string;
}

export interface SearchResult {
    documents: Document[];
    totalResults: number;
    source: string;
}

export interface SearchFilters {
    sources: string[];
    types: string[];
    language?: string;
    yearFrom?: number;
    yearTo?: number;
}

export interface HistoryItem {
    id: string;
    query: string;
    timestamp: Date;
    resultCount: number;
}

export interface Bookmark {
    id: string;
    document: Document;
    addedAt: Date;
    notes?: string;
}
