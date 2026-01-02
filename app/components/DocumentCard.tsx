'use client';

import React from 'react';
import { Document } from '@/app/types';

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
    libgen: 'Library Genesis',
};

const typeIcons: Record<string, React.ReactNode> = {
    pdf: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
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
        </svg>
    ),
};

export default function DocumentCard({ document, onBookmark, isBookmarked }: DocumentCardProps) {
    const truncateDescription = (text: string, maxLength: number = 150) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    };

    return (
        <div className="doc-card group">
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
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-[var(--text-primary)] leading-tight line-clamp-2">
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
                    </p>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`source-badge ${document.source}`}>
                            {sourceLabels[document.source]}
                        </span>
                        <span className="type-badge">
                            {typeIcons[document.type]}
                            {document.type.toUpperCase()}
                        </span>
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

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                        {document.previewUrl && (
                            <a
                                href={document.previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary flex items-center gap-2 text-sm"
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                                Preview
                            </a>
                        )}
                        {document.downloadUrl && (
                            <a
                                href={document.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary flex items-center gap-2 text-sm"
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                <span>Download</span>
                            </a>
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
        </div>
    );
}
