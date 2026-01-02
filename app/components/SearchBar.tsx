'use client';

import React from 'react';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: () => void;
    isLoading?: boolean;
}

export default function SearchBar({ value, onChange, onSearch, isLoading }: SearchBarProps) {
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isLoading) {
            onSearch();
        }
    };

    return (
        <div className="relative w-full max-w-3xl mx-auto">
            {/* Search Icon */}
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                </svg>
            </div>

            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Search for textbooks, novels, papers..."
                className="search-input"
                disabled={isLoading}
            />

            {/* Search Button */}
            <button
                onClick={onSearch}
                disabled={isLoading || !value.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary flex items-center gap-2"
                style={{ padding: '0.625rem 1.25rem' }}
            >
                {isLoading ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Searching...</span>
                    </>
                ) : (
                    <span>Search</span>
                )}
            </button>

            {/* Keyboard hint */}
            <div className="absolute -bottom-6 left-0 text-xs text-[var(--text-muted)]">
                Press <kbd className="px-1.5 py-0.5 bg-[var(--bg-tertiary)] rounded text-[var(--text-secondary)] border border-[var(--border-color)]">Enter</kbd> to search
            </div>
        </div>
    );
}
