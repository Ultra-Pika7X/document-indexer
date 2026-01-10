'use client';

import React from 'react';
import { Document } from '@/app/types';

interface MetadataViewProps {
    document: Document;
    onClose?: () => void;
}

export default function MetadataView({ document, onClose }: MetadataViewProps) {
    return (
        <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-color)] overflow-hidden shadow-2xl max-w-4xl w-full mx-auto my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Header / Status Bar */}
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-500">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M12 8v4" />
                        <path d="M12 16h.01" />
                    </svg>
                    <span className="font-medium text-sm">Full document unavailable – showing accessible content</span>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            <div className="p-8">
                {/* Document Header */}
                <div className="flex gap-6 mb-8">
                    <div className="flex-shrink-0 w-32 h-44 rounded-lg overflow-hidden bg-[var(--bg-tertiary)] shadow-lg">
                        {document.coverImage ? (
                            <img src={document.coverImage} alt={document.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                </svg>
                            </div>
                        )}
                    </div>

                    <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-2 leading-tight">
                            {document.title}
                        </h1>
                        <p className="text-lg text-[var(--text-secondary)] mb-4">
                            by <span className="font-medium text-[var(--text-primary)]">{document.author}</span>
                        </p>

                        <div className="flex flex-wrap gap-2 mb-6">
                            {document.year && (
                                <span className="px-3 py-1 bg-[var(--bg-tertiary)] rounded-full text-sm font-medium text-[var(--text-secondary)]">
                                    {document.year}
                                </span>
                            )}
                            <span className={`px-3 py-1 rounded-full text-sm font-medium bg-amber-500/10 text-amber-500`}>
                                Metadata Only
                            </span>
                            <span className="px-3 py-1 bg-[var(--bg-tertiary)] rounded-full text-sm font-medium text-[var(--text-secondary)] uppercase">
                                {document.type}
                            </span>
                        </div>

                        {/* Source Access Options */}
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={document.previewUrl || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`btn-secondary flex items-center gap-2 ${!document.previewUrl ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                    <polyline points="15 3 21 3 21 9" />
                                    <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                                View at Source
                            </a>
                        </div>
                    </div>
                </div>

                {/* Start of Content / Metadata Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column: Abstract & Keywords */}
                    <div className="md:col-span-2 space-y-8">
                        <section>
                            <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">Abstract / Description</h3>
                            <div className="prose prose-invert max-w-none text-[var(--text-secondary)] leading-relaxed">
                                {document.abstract || document.description || "No abstract available."}
                            </div>
                        </section>

                        {document.subjects && document.subjects.length > 0 && (
                            <section>
                                <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">Keywords & Subjects</h3>
                                <div className="flex flex-wrap gap-2">
                                    {document.subjects.map((subject, i) => (
                                        <span key={i} className="px-2.5 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-md text-sm border border-[var(--border-color)]">
                                            {subject}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Placeholders for extracted content/snippets (Future Phase) */}
                        <section className="p-4 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] opacity-70">
                            <h4 className="text-sm font-semibold text-[var(--text-muted)] mb-2 flex items-center gap-2">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.35-4.35" />
                                </svg>
                                Keyword Snippets (Coming Soon)
                            </h4>
                            <p className="text-sm text-[var(--text-muted)]">
                                In Phase 3, we will extract and display keyword occurences from the document text here.
                            </p>
                        </section>
                    </div>

                    {/* Right Column: Metadata */}
                    <div className="space-y-6">
                        <div className="bg-[var(--bg-tertiary)] rounded-lg p-5 border border-[var(--border-color)]">
                            <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-4">Bibliographic Data</h3>

                            <dl className="space-y-4 text-sm">
                                {document.doi && (
                                    <div>
                                        <dt className="text-[var(--text-muted)] mb-1">DOI</dt>
                                        <dd className="font-mono text-[var(--text-primary)] break-all">{document.doi}</dd>
                                    </div>
                                )}
                                {document.publisher && (
                                    <div>
                                        <dt className="text-[var(--text-muted)] mb-1">Publisher</dt>
                                        <dd className="text-[var(--text-primary)]">{document.publisher}</dd>
                                    </div>
                                )}
                                {document.journal && (
                                    <div>
                                        <dt className="text-[var(--text-muted)] mb-1">Journal/Venue</dt>
                                        <dd className="text-[var(--text-primary)]">{document.journal}</dd>
                                    </div>
                                )}
                                {document.citationCount !== undefined && (
                                    <div>
                                        <dt className="text-[var(--text-muted)] mb-1">Citations</dt>
                                        <dd className="text-[var(--text-primary)] font-medium">{document.citationCount}</dd>
                                    </div>
                                )}
                                {document.isbn && (
                                    <div>
                                        <dt className="text-[var(--text-muted)] mb-1">ISBN</dt>
                                        <dd className="font-mono text-[var(--text-primary)]">{document.isbn}</dd>
                                    </div>
                                )}
                                <div>
                                    <dt className="text-[var(--text-muted)] mb-1">Source</dt>
                                    <dd className="text-[var(--text-primary)] capitalize">{document.source}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
