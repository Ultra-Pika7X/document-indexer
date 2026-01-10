'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SourceFilterProps {
    activeSources: string[];
    onToggle: (source: string) => void;
}

interface Source {
    id: string;
    name: string;
    shortName: string;
    category: 'academic' | 'library' | 'openaccess';
    color: string;
    icon: React.ReactNode;
    docCount: string;
}

const sources: Source[] = [
    // Academic Sources
    {
        id: 'core',
        name: 'CORE',
        shortName: 'CORE',
        category: 'academic',
        color: '#3b82f6',
        docCount: '200M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
            </svg>
        ),
    },
    {
        id: 'semantic',
        name: 'Semantic Scholar',
        shortName: 'Semantic',
        category: 'academic',
        color: '#8b5cf6',
        docCount: '200M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2a10 10 0 1 0 10 10" />
                <path d="M12 12l8-8" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        ),
    },
    {
        id: 'openalex',
        name: 'OpenAlex',
        shortName: 'OpenAlex',
        category: 'academic',
        color: '#22c55e',
        docCount: '250M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
        ),
    },
    {
        id: 'arxiv',
        name: 'arXiv',
        shortName: 'arXiv',
        category: 'academic',
        color: '#ef4444',
        docCount: '2M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
            </svg>
        ),
    },
    {
        id: 'pubmed',
        name: 'PubMed',
        shortName: 'PubMed',
        category: 'academic',
        color: '#06b6d4',
        docCount: '35M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        ),
    },
    {
        id: 'crossref',
        name: 'CrossRef',
        shortName: 'CrossRef',
        category: 'academic',
        color: '#f97316',
        docCount: '150M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
        ),
    },
    // Library Sources
    {
        id: 'archive',
        name: 'Internet Archive',
        shortName: 'Archive',
        category: 'library',
        color: '#ef4444',
        docCount: '28M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 21V7l9-4 9 4v14" />
                <path d="M9 21v-8h6v8" />
                <path d="M3 7h18" />
                <path d="M6 11v4" />
                <path d="M18 11v4" />
            </svg>
        ),
    },
    {
        id: 'openlibrary',
        name: 'Open Library',
        shortName: 'OpenLib',
        category: 'library',
        color: '#10b981',
        docCount: '20M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
        ),
    },
    {
        id: 'gutenberg',
        name: 'Project Gutenberg',
        shortName: 'Gutenberg',
        category: 'library',
        color: '#f59e0b',
        docCount: '70K+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
    },
    {
        id: 'google',
        name: 'Google Books',
        shortName: 'Google',
        category: 'library',
        color: '#3b82f6',
        docCount: '40M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8" />
                <path d="M12 8v8" />
            </svg>
        ),
    },
    {
        id: 'hathitrust',
        name: 'HathiTrust',
        shortName: 'Hathi',
        category: 'library',
        color: '#6366f1',
        docCount: '17M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <path d="M22 6l-10 7L2 6" />
            </svg>
        ),
    },
    {
        id: 'standardebooks',
        name: 'Standard Ebooks',
        shortName: 'StdBooks',
        category: 'library',
        color: '#a855f7',
        docCount: '800+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
        ),
    },
    // Open Access Sources
    {
        id: 'doab',
        name: 'DOAB',
        shortName: 'DOAB',
        category: 'openaccess',
        color: '#14b8a6',
        docCount: '8K+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <path d="M12 8v8" />
                <path d="M8 12h8" />
            </svg>
        ),
    },
    {
        id: 'doaj',
        name: 'DOAJ',
        shortName: 'DOAJ',
        category: 'openaccess',
        color: '#f43f5e',
        docCount: '9M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <path d="M14 2v6h6" />
            </svg>
        ),
    },
    {
        id: 'europeana',
        name: 'Europeana',
        shortName: 'Europeana',
        category: 'openaccess',
        color: '#eab308',
        docCount: '50M+',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
        ),
    },
];

const categoryLabels = {
    academic: 'Academic',
    library: 'Libraries',
    openaccess: 'Open Access',
};

const categoryColors = {
    academic: '#6366f1',
    library: '#10b981',
    openaccess: '#f59e0b',
};

export default function SourceFilter({ activeSources, onToggle }: SourceFilterProps) {
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

    const categories = ['academic', 'library', 'openaccess'] as const;

    const getActiveCount = (category: string) => {
        return sources.filter(s => s.category === category && activeSources.includes(s.id)).length;
    };

    const getTotalCount = (category: string) => {
        return sources.filter(s => s.category === category).length;
    };

    const toggleCategory = (category: string) => {
        const categorySources = sources.filter(s => s.category === category);
        const allActive = categorySources.every(s => activeSources.includes(s.id));

        categorySources.forEach(s => {
            if (allActive && activeSources.length > categorySources.length) {
                // Deactivate all in category
                if (activeSources.includes(s.id)) onToggle(s.id);
            } else if (!allActive) {
                // Activate all in category
                if (!activeSources.includes(s.id)) onToggle(s.id);
            }
        });
    };

    return (
        <div className="source-filter-container">
            {/* Category Toggles */}
            <div className="flex flex-wrap gap-2 mb-4">
                {categories.map((category) => (
                    <button
                        key={category}
                        onClick={() => setExpandedCategory(expandedCategory === category ? null : category)}
                        className={`category-chip ${expandedCategory === category ? 'active' : ''}`}
                        style={{
                            '--category-color': categoryColors[category],
                        } as React.CSSProperties}
                    >
                        <span className="category-dot" style={{ background: categoryColors[category] }} />
                        {categoryLabels[category]}
                        <span className="category-count">
                            {getActiveCount(category)}/{getTotalCount(category)}
                        </span>
                        <motion.svg
                            animate={{ rotate: expandedCategory === category ? 180 : 0 }}
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="m6 9 6 6 6-6" />
                        </motion.svg>
                    </button>
                ))}

                {/* Quick Toggle All */}
                <button
                    onClick={() => {
                        const allActive = sources.every(s => activeSources.includes(s.id));
                        sources.forEach(s => {
                            if (allActive) {
                                // Keep only first 4 sources active
                                if (!['archive', 'openlibrary', 'gutenberg', 'google'].includes(s.id)) {
                                    if (activeSources.includes(s.id)) onToggle(s.id);
                                }
                            } else {
                                if (!activeSources.includes(s.id)) onToggle(s.id);
                            }
                        });
                    }}
                    className="category-chip all-toggle"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                    </svg>
                    {sources.every(s => activeSources.includes(s.id)) ? 'Less' : 'All'}
                </button>
            </div>

            {/* Expanded Category Sources */}
            <AnimatePresence>
                {expandedCategory && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="expanded-sources overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-3 pt-2">
                            <span className="text-sm font-medium text-[var(--text-secondary)]">
                                {categoryLabels[expandedCategory as keyof typeof categoryLabels]} Sources
                            </span>
                            <button
                                onClick={() => toggleCategory(expandedCategory)}
                                className="text-xs px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                            >
                                Toggle All
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2 pb-2">
                            {sources
                                .filter(s => s.category === expandedCategory)
                                .map((source) => (
                                    <motion.button
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        key={source.id}
                                        onClick={() => onToggle(source.id)}
                                        className={`filter-chip ${activeSources.includes(source.id) ? 'active' : ''}`}
                                        style={activeSources.includes(source.id) ? {
                                            background: `linear-gradient(135deg, ${source.color}dd, ${source.color}99)`,
                                            borderColor: 'transparent'
                                        } : {}}
                                    >
                                        {source.icon}
                                        <span className="hidden sm:inline">{source.name}</span>
                                        <span className="sm:hidden">{source.shortName}</span>
                                        <span className="text-xs opacity-70">{source.docCount}</span>
                                    </motion.button>
                                ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Active Sources Summary */}
            {!expandedCategory && (
                <div className="active-sources-bar">
                    {sources
                        .filter(s => activeSources.includes(s.id))
                        .slice(0, 8)
                        .map((source) => (
                            <div
                                key={source.id}
                                className="active-source-pill"
                                style={{ borderColor: source.color }}
                                title={source.name}
                            >
                                {source.icon}
                                <span className="hidden lg:inline">{source.shortName}</span>
                            </div>
                        ))}
                    {activeSources.length > 8 && (
                        <span className="text-sm text-[var(--text-muted)]">
                            +{activeSources.length - 8} more
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
