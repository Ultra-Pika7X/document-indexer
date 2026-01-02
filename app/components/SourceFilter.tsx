'use client';

import React from 'react';

interface SourceFilterProps {
    activeSources: string[];
    onToggle: (source: string) => void;
}

const sources = [
    {
        id: 'archive',
        name: 'Internet Archive',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 21V7l9-4 9 4v14" />
                <path d="M9 21v-8h6v8" />
                <path d="M3 7h18" />
                <path d="M6 11v4" />
                <path d="M18 11v4" />
            </svg>
        ),
        color: '#ef4444'
    },
    {
        id: 'openlibrary',
        name: 'Open Library',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
        ),
        color: '#10b981'
    },
    {
        id: 'gutenberg',
        name: 'Project Gutenberg',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
        color: '#f59e0b'
    },
    {
        id: 'google',
        name: 'Google Books',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8" />
                <path d="M12 8v8" />
            </svg>
        ),
        color: '#3b82f6'
    },
];

export default function SourceFilter({ activeSources, onToggle }: SourceFilterProps) {
    return (
        <div className="flex flex-wrap gap-2">
            {sources.map((source) => (
                <button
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
                    <span className="sm:hidden">{source.name.split(' ')[0]}</span>
                </button>
            ))}
        </div>
    );
}
