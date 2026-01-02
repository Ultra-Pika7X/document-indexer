'use client';

import React from 'react';
import { Document } from '@/app/types';
import { HistoryItem, Bookmark } from '@/app/types';

interface SidebarProps {
    history: HistoryItem[];
    bookmarks: Bookmark[];
    onHistoryClick: (query: string) => void;
    onClearHistory: () => void;
    onBookmarkClick: (doc: Document) => void;
    onRemoveBookmark: (id: string) => void;
    activeTab: 'history' | 'bookmarks';
    onTabChange: (tab: 'history' | 'bookmarks') => void;
}

export default function Sidebar({
    history,
    bookmarks,
    onHistoryClick,
    onClearHistory,
    onBookmarkClick,
    onRemoveBookmark,
    activeTab,
    onTabChange,
}: SidebarProps) {
    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        <path d="M8 7h8" />
                        <path d="M8 11h6" />
                    </svg>
                </div>
                <div className="sidebar-text">
                    <h1 className="text-lg font-bold gradient-text">DocuHunt</h1>
                    <p className="text-xs text-[var(--text-muted)]">Find any document</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-[var(--bg-tertiary)] rounded-lg mb-4">
                <button
                    onClick={() => onTabChange('history')}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${activeTab === 'history'
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                >
                    <span className="sidebar-text">History</span>
                    <svg className="lg:hidden mx-auto" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                    </svg>
                </button>
                <button
                    onClick={() => onTabChange('bookmarks')}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${activeTab === 'bookmarks'
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                >
                    <span className="sidebar-text">Saved</span>
                    <svg className="lg:hidden mx-auto" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === 'history' ? (
                    <>
                        {history.length > 0 ? (
                            <div className="space-y-2">
                                {history.slice(0, 20).map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => onHistoryClick(item.query)}
                                        className="w-full text-left p-3 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--bg-card-hover)] transition-all group"
                                    >
                                        <div className="flex items-start gap-3">
                                            <svg className="w-4 h-4 mt-0.5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="11" cy="11" r="8" />
                                                <path d="m21 21-4.35-4.35" />
                                            </svg>
                                            <div className="flex-1 min-w-0 sidebar-text">
                                                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                                    {item.query}
                                                </p>
                                                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                                    {item.resultCount} results • {formatDate(item.timestamp)}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg className="w-12 h-12 mx-auto mb-3 text-[var(--text-muted)] opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                                <p className="text-sm text-[var(--text-muted)] sidebar-text">No search history yet</p>
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        {bookmarks.length > 0 ? (
                            <div className="space-y-2">
                                {bookmarks.map((bookmark) => (
                                    <div
                                        key={bookmark.id}
                                        className="p-3 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--bg-card-hover)] transition-all group relative"
                                    >
                                        <button
                                            onClick={() => onBookmarkClick(bookmark.document)}
                                            className="w-full text-left"
                                        >
                                            <div className="flex items-start gap-3">
                                                {bookmark.document.coverImage ? (
                                                    <img
                                                        src={bookmark.document.coverImage}
                                                        alt=""
                                                        className="w-10 h-14 object-cover rounded"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-14 bg-[var(--bg-card)] rounded flex items-center justify-center">
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--text-muted)]">
                                                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <div className="flex-1 min-w-0 sidebar-text">
                                                    <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-2">
                                                        {bookmark.document.title}
                                                    </p>
                                                    <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                                                        {bookmark.document.author}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRemoveBookmark(bookmark.id);
                                            }}
                                            className="absolute top-2 right-2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-red-400 transition-all"
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <line x1="18" y1="6" x2="6" y2="18" />
                                                <line x1="6" y1="6" x2="18" y2="18" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg className="w-12 h-12 mx-auto mb-3 text-[var(--text-muted)] opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                                </svg>
                                <p className="text-sm text-[var(--text-muted)] sidebar-text">No bookmarks yet</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Clear History Button */}
            {activeTab === 'history' && history.length > 0 && (
                <button
                    onClick={onClearHistory}
                    className="mt-4 w-full py-2.5 text-sm text-[var(--text-muted)] hover:text-red-400 transition-colors sidebar-text"
                >
                    Clear History
                </button>
            )}

            {/* Stats */}
            <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                <div className="flex justify-between text-xs text-[var(--text-muted)] sidebar-text">
                    <span>{history.length} searches</span>
                    <span>{bookmarks.length} saved</span>
                </div>
            </div>
        </aside>
    );
}
