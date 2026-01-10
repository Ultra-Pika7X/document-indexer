'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Document } from '@/app/types';
import MetadataView from './Reader/MetadataView';
import ReaderModal from './Reader/ReaderModal';
import { useDownloads } from '@/app/context/DownloadContext';

interface DocumentCardProps {
    document: Document;
    onBookmark?: (doc: Document) => void;
    isBookmarked?: boolean;
}

const sourceLabels: Record<string, string> = {
    archive: 'Internet Archive',
    openlibrary: 'Open Library',
    gutenberg: 'Gutenberg',
    google: 'Google Books',
    core: 'CORE',
    semantic: 'Semantic Scholar',
    openalex: 'OpenAlex',
    arxiv: 'arXiv',
    pubmed: 'PubMed',
    crossref: 'CrossRef',
    doab: 'DOAB',
    doaj: 'DOAJ',
    europeana: 'Europeana',
    hathitrust: 'HathiTrust',
    standardebooks: 'Standard Ebooks',
};

const sourceColors: Record<string, string> = {
    archive: '#ef4444',
    openlibrary: '#10b981',
    gutenberg: '#f59e0b',
    google: '#3b82f6',
    core: '#3b82f6',
    semantic: '#8b5cf6',
    openalex: '#22c55e',
    arxiv: '#ef4444',
    pubmed: '#06b6d4',
    crossref: '#f97316',
    doab: '#14b8a6',
    doaj: '#f43f5e',
    europeana: '#eab308',
    hathitrust: '#6366f1',
    standardebooks: '#a855f7',
};

const typeIcons: Record<string, React.ReactNode> = {
    pdf: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
    ),
    epub: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
    ),
    book: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
    ),
    txt: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
        </svg>
    ),
    html: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    ),
    paper: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
        </svg>
    ),
    article: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8" />
            <path d="M15 18h-5" />
            <path d="M10 6h8v4h-8V6Z" />
        </svg>
    ),
    preprint: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="m9 15 2 2 4-4" />
        </svg>
    ),
    thesis: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
    ),
    report: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M12 18v-6" />
            <path d="M8 18v-1" />
            <path d="M16 18v-3" />
        </svg>
    ),
};

const accessTypeIcons: Record<string, React.ReactNode> = {
    full: (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    ),
    preview: (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    ),
    'metadata-only': (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    ),
};

const accessTypeLabels: Record<string, string> = {
    full: 'Full Access',
    preview: 'Preview',
    'metadata-only': 'Metadata Only',
};

export default function DocumentCard({ document, onBookmark, isBookmarked }: DocumentCardProps) {
    const [showMetadata, setShowMetadata] = useState(false);
    const [showReader, setShowReader] = useState(false);
    const { addDownload } = useDownloads();

    const truncateDescription = (text: string, maxLength: number = 150) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    };

    const formatCitations = (count: number) => {
        if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
        if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
        return count.toString();
    };

    return (
        <>
            <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="doc-card group"
            >
                <div className="flex gap-4">
                    {/* Cover Image */}
                    <div className="flex-shrink-0 w-24 h-32 rounded-lg overflow-hidden bg-[var(--bg-tertiary)] relative">
                        {document.coverImage ? (
                            <img
                                src={document.coverImage}
                                alt={document.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                                }}
                            />
                        ) : null}
                        <div className={`absolute inset-0 flex items-center justify-center text-[var(--text-muted)] ${document.coverImage ? 'hidden' : ''}`}>
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                            </svg>
                        </div>

                        {/* Access Type Badge Overlay */}
                        <div
                            className={`absolute bottom-0 left-0 right-0 py-1 px-2 flex items-center justify-center gap-1 text-xs font-medium access-badge ${document.accessType}`}
                        >
                            {accessTypeIcons[document.accessType || 'preview']}
                            <span className="hidden sm:inline">{accessTypeLabels[document.accessType || 'preview']}</span>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 mb-2">
                            <h3
                                className="font-semibold text-lg text-[var(--text-primary)] leading-tight line-clamp-2 cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
                                onClick={() => setShowMetadata(true)}
                            >
                                {document.title}
                            </h3>
                            <button
                                onClick={() => onBookmark?.(document)}
                                className="flex-shrink-0 btn-icon"
                                title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill={isBookmarked ? 'currentColor' : 'none'}
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                                </svg>
                            </button>
                        </div>

                        {/* Author */}
                        <p className="text-sm text-[var(--text-secondary)] mb-2">
                            by <span className="text-[var(--text-primary)]">{document.author}</span>
                            {document.year && <span className="text-[var(--text-muted)]"> • {document.year}</span>}
                            {document.journal && <span className="text-[var(--text-muted)]"> • {document.journal}</span>}
                        </p>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-2 mb-3">
                            <span
                                className={`source-badge ${document.source}`}
                                style={{
                                    background: `${sourceColors[document.source]}22`,
                                    color: sourceColors[document.source],
                                }}
                            >
                                {sourceLabels[document.source]}
                            </span>
                            <span className="type-badge">
                                {typeIcons[document.type] || typeIcons.paper}
                                {document.type.toUpperCase()}
                            </span>
                            {document.citationCount !== undefined && document.citationCount > 0 && (
                                <span className="citation-badge">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21c0 1 0 1 1 1z" />
                                        <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
                                    </svg>
                                    {formatCitations(document.citationCount)} citations
                                </span>
                            )}
                            {document.pageCount && (
                                <span className="type-badge">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                    </svg>
                                    {document.pageCount} pages
                                </span>
                            )}
                            {document.language && (
                                <span className="type-badge">
                                    {document.language.toUpperCase()}
                                </span>
                            )}
                        </div>

                        {/* Description */}
                        {document.description && (
                            <p className="text-sm text-[var(--text-muted)] mb-4 line-clamp-2">
                                {truncateDescription(document.description)}
                            </p>
                        )}

                        {/* DOI */}
                        {document.doi && (
                            <div className="mb-3">
                                <a
                                    href={`https://doi.org/${document.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-[var(--accent-primary)] hover:underline"
                                >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                    </svg>
                                    DOI: {document.doi}
                                </a>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                            {/* Always show Details/Metadata button for Metadata Only items */}
                            {document.accessType === 'metadata-only' ? (
                                <button
                                    onClick={() => setShowMetadata(true)}
                                    className="btn-secondary flex items-center gap-2 text-sm bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20"
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="16" x2="12" y2="12" />
                                        <line x1="12" y1="8" x2="12.01" y2="8" />
                                    </svg>
                                    View Metadata
                                </button>
                            ) : null}

                            {document.previewUrl && (
                                <button
                                    onClick={() => setShowReader(true)}
                                    className="btn-secondary flex items-center gap-2 text-sm"
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                    Preview
                                </button>
                            )}
                            {document.downloadUrl && (
                                <button
                                    onClick={() => addDownload(document)}
                                    className="btn-primary flex items-center gap-2 text-sm"
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                    <span>Download</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Subjects */}
                {document.subjects && document.subjects.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                        <div className="flex flex-wrap gap-1.5">
                            {document.subjects.slice(0, 4).map((subject, index) => (
                                <span
                                    key={index}
                                    className="px-2.5 py-1 bg-[var(--bg-tertiary)] rounded-full text-xs text-[var(--text-muted)]"
                                >
                                    {subject.length > 30 ? subject.substring(0, 30) + '...' : subject}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </motion.div>


            {showMetadata && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowMetadata(false)}>
                    <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <MetadataView document={document} onClose={() => setShowMetadata(false)} />
                    </div>
                </div>
            )}

            {/* Reader Modal */}
            {showReader && (
                <ReaderModal document={document} onClose={() => setShowReader(false)} />
            )}
        </>
    );
}
