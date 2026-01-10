export type SourceType =
    | 'archive' | 'openlibrary' | 'gutenberg' | 'google'
    | 'core' | 'semantic' | 'openalex' | 'arxiv' | 'pubmed' | 'crossref'
    | 'doab' | 'doaj' | 'europeana' | 'hathitrust' | 'standardebooks';

export type DocumentType = 'pdf' | 'epub' | 'txt' | 'html' | 'book' | 'paper' | 'article' | 'preprint' | 'thesis' | 'report';

export type CategoryType = 'academic' | 'library' | 'government' | 'archive';

export type AccessType = 'full' | 'preview' | 'metadata-only';

export interface Document {
    id: string;
    title: string;
    author: string;
    description: string;
    coverImage?: string;
    source: SourceType;
    type: DocumentType;
    category: CategoryType;
    accessType: AccessType;
    year?: string;
    language?: string;
    downloadUrl?: string;
    previewUrl?: string;
    pageCount?: number;
    fileSize?: string;
    subjects?: string[];
    isbn?: string;
    publisher?: string;
    doi?: string;
    citationCount?: number;
    abstract?: string;
    journal?: string;
    venue?: string;
    score?: number;
    format?: string;
}

export interface SearchResult {
    documents: Document[];
    totalResults: number;
    source: string;
}

export interface SearchFilters {
    sources: string[];
    types: string[];
    categories: CategoryType[];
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

export interface SourceInfo {
    id: SourceType;
    name: string;
    category: CategoryType;
    color: string;
    description: string;
    documentsCount: string;
}

