'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Document, HistoryItem, Bookmark } from '@/app/types';
import SearchBar from '@/app/components/SearchBar';
import DocumentCard from '@/app/components/DocumentCard';
import SourceFilter from '@/app/components/SourceFilter';
import Sidebar from '@/app/components/Sidebar';
import LoadingSkeleton from '@/app/components/LoadingSkeleton';

import { offlineStorage } from './lib/storage';

export default function Home() {
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeSources, setActiveSources] = useState<string[]>([
    'archive', 'openlibrary', 'gutenberg', 'google',
    'core', 'semantic', 'openalex', 'arxiv', 'pubmed', 'crossref',
    'doab', 'doaj', 'europeana', 'hathitrust', 'standardebooks'
  ]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [sidebarTab, setSidebarTab] = useState<'history' | 'bookmarks'>('history');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Load history and bookmarks from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    const savedBookmarks = localStorage.getItem('bookmarks');

    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('docuhunt-history', JSON.stringify(history));
    }
  }, [history]);

  // Save bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem('docuhunt-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Helper to add to history
  const addToHistory = (searchQuery: string, resultCount: number) => {
    const newHistoryItem: HistoryItem = {
      id: Date.now().toString(),
      query: searchQuery.trim(),
      timestamp: new Date(),
      resultCount: resultCount,
    };

    setHistory((prev) => {
      // Remove duplicates and add new item at the start
      const filtered = prev.filter((item) => item.query.toLowerCase() !== searchQuery.toLowerCase());
      return [newHistoryItem, ...filtered].slice(0, 50);
    });
  };

  // Search function
  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&sources=${activeSources.join(',')}`
      );

      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      setDocuments(data.documents);

      // Add to history
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        query: query.trim(),
        timestamp: new Date(),
        resultCount: data.documents.length,
      };

      setHistory((prev) => {
        // Remove duplicates and add new item at the start
        const filtered = prev.filter((item) => item.query.toLowerCase() !== query.toLowerCase());
        return [newHistoryItem, ...filtered].slice(0, 50);
      });

      if (data.documents.length === 0) {
        showToast('No documents found. Try different keywords.', 'info');
      }
    } catch (error) {
      console.error('Search error:', error);
      showToast('Search failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [query, activeSources]);

  // Toggle source filter
  const handleSourceToggle = (source: string) => {
    setActiveSources((prev) => {
      if (prev.includes(source)) {
        if (prev.length === 1) return prev; // Keep at least one source
        return prev.filter((s) => s !== source);
      }
      return [...prev, source];
    });
  };

  // Handle bookmark
  const handleBookmark = (doc: Document) => {
    const existingBookmark = bookmarks.find((b) => b.document.id === doc.id);

    if (existingBookmark) {
      setBookmarks((prev) => prev.filter((b) => b.document.id !== doc.id));
      showToast('Removed from bookmarks', 'info');
    } else {
      const newBookmark: Bookmark = {
        id: Date.now().toString(),
        document: doc,
        addedAt: new Date(),
      };
      setBookmarks((prev) => [newBookmark, ...prev]);
      showToast('Added to bookmarks!', 'success');
    }
  };

  // Check if document is bookmarked
  const isBookmarked = (docId: string) => {
    return bookmarks.some((b) => b.document.id === docId);
  };

  // Handle history click
  const handleHistoryClick = (searchQuery: string) => {
    setQuery(searchQuery);
    // Trigger search after state update
    setTimeout(() => {
      const searchInput = document.querySelector('.search-input') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }, 100);
  };

  // Clear history
  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('docuhunt-history');
    showToast('History cleared', 'info');
  };

  // Remove bookmark
  const handleRemoveBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    showToast('Removed from bookmarks', 'info');
  };

  // Handle bookmark click - open preview
  const handleBookmarkClick = (doc: Document) => {
    if (doc.previewUrl) {
      window.open(doc.previewUrl, '_blank');
    }
  };

  // Filter documents by type
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const filteredDocuments = typeFilter === 'all'
    ? documents
    : documents.filter((doc) => doc.type === typeFilter);

  return (
    <>
      {/* Background Orbs */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      {/* Sidebar */}
      <Sidebar
        history={history}
        bookmarks={bookmarks}
        onHistoryClick={handleHistoryClick}
        onClearHistory={handleClearHistory}
        onBookmarkClick={handleBookmarkClick}
        onRemoveBookmark={handleRemoveBookmark}
        activeTab={sidebarTab}
        onTabChange={setSidebarTab}
      />

      {/* Main Content */}
      <main className="main-content">
        <div className="px-6 lg:px-12 py-8">
          {/* Header */}
          <header className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
              <span className="text-sm text-[var(--text-secondary)]">
                Searching across <span className="font-semibold text-[var(--text-primary)]">{activeSources.length}</span> sources
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Research <span className="gradient-text">Engine</span>
            </h1>
            <p className="text-lg text-[var(--text-secondary)] max-w-3xl mx-auto">
              Search across academic repositories, digital libraries, and open-access archives.
              Find papers, books, theses, and more from 15+ trusted sources.
            </p>
          </header>

          {/* Search Section */}
          <section className="max-w-4xl mx-auto mb-12">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSearch={handleSearch}
              isLoading={isLoading}
            />

            {/* Source Filters */}
            <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-4">
              <span className="text-sm text-[var(--text-muted)]">Search in:</span>
              <SourceFilter
                activeSources={activeSources}
                onToggle={handleSourceToggle}
              />
            </div>
          </section>

          {/* Results Section */}
          {hasSearched && (
            <section className="max-w-6xl mx-auto">
              {/* Results Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                    {isLoading ? 'Searching...' : `${filteredDocuments.length} Results`}
                  </h2>
                  {!isLoading && documents.length > 0 && (
                    <p className="text-sm text-[var(--text-muted)]">
                      Found documents from {new Set(documents.map(d => d.source)).size} sources
                    </p>
                  )}
                </div>

                {/* Type Filter */}
                {documents.length > 0 && !isLoading && (
                  <div className="flex gap-2 flex-wrap">
                    {['all', 'paper', 'article', 'preprint', 'book', 'pdf', 'epub'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setTypeFilter(type)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${typeFilter === type
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                      >
                        {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Results Grid */}
              {isLoading ? (
                <LoadingSkeleton count={6} />
              ) : filteredDocuments.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      onBookmark={handleBookmark}
                      isBookmarked={isBookmarked(doc.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)]">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                    <path d="M8 11h6" />
                  </svg>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                    No documents found
                  </h3>
                  <p className="text-[var(--text-muted)]">
                    Try different keywords or enable more sources
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Initial State - Popular Searches */}
          {!hasSearched && (
            <section className="max-w-4xl mx-auto">
              <h3 className="text-center text-lg font-semibold text-[var(--text-secondary)] mb-6">
                Popular Searches
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  'Artificial Intelligence',
                  'Machine Learning',
                  'Quantum Computing',
                  'Climate Change',
                  'Neuroscience',
                  'Genomics',
                  'Cryptography',
                  'Renaissance Art',
                  'Philosophy',
                  'Economics',
                ].map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setQuery(term);
                      setTimeout(handleSearch, 100);
                    }}
                    className="px-4 py-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Stats Cards */}
              <div className="mt-16">
                <h4 className="text-center text-sm font-medium text-[var(--text-muted)] mb-6">Academic Sources</h4>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-8">
                  {[
                    { name: 'CORE', count: '200M+', color: '#3b82f6' },
                    { name: 'Semantic Scholar', count: '200M+', color: '#8b5cf6' },
                    { name: 'OpenAlex', count: '250M+', color: '#22c55e' },
                    { name: 'arXiv', count: '2M+', color: '#ef4444' },
                    { name: 'PubMed', count: '35M+', color: '#06b6d4' },
                    { name: 'CrossRef', count: '150M+', color: '#f97316' },
                  ].map((source) => (
                    <div key={source.name} className="stats-card mini">
                      <div className="stats-number" style={{ color: source.color, fontSize: '1.25rem' }}>{source.count}</div>
                      <p className="text-xs text-[var(--text-muted)]">{source.name}</p>
                    </div>
                  ))}
                </div>

                <h4 className="text-center text-sm font-medium text-[var(--text-muted)] mb-6">Libraries & Archives</h4>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-8">
                  {[
                    { name: 'Archive.org', count: '28M+', color: '#ef4444' },
                    { name: 'Open Library', count: '20M+', color: '#10b981' },
                    { name: 'Gutenberg', count: '70K+', color: '#f59e0b' },
                    { name: 'Google Books', count: '40M+', color: '#3b82f6' },
                    { name: 'HathiTrust', count: '17M+', color: '#6366f1' },
                    { name: 'Std Ebooks', count: '800+', color: '#a855f7' },
                  ].map((source) => (
                    <div key={source.name} className="stats-card mini">
                      <div className="stats-number" style={{ color: source.color, fontSize: '1.25rem' }}>{source.count}</div>
                      <p className="text-xs text-[var(--text-muted)]">{source.name}</p>
                    </div>
                  ))}
                </div>

                <h4 className="text-center text-sm font-medium text-[var(--text-muted)] mb-6">Open Access</h4>
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {[
                    { name: 'DOAB', count: '80K+', color: '#14b8a6' },
                    { name: 'DOAJ', count: '9M+', color: '#f43f5e' },
                    { name: 'Europeana', count: '50M+', color: '#eab308' },
                  ].map((source) => (
                    <div key={source.name} className="stats-card mini">
                      <div className="stats-number" style={{ color: source.color, fontSize: '1.25rem' }}>{source.count}</div>
                      <p className="text-xs text-[var(--text-muted)]">{source.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <footer className="border-t border-[var(--border-color)] mt-16">
          <div className="px-6 lg:px-12 py-8">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <div>
                  <span className="font-bold text-lg gradient-text">DocuHunt</span>
                  <p className="text-xs text-[var(--text-muted)]">Research Engine</p>
                </div>
              </div>
              <p className="text-sm text-[var(--text-muted)] text-center">
                Searching across 15+ academic repositories, digital libraries, and open-access archives
              </p>
              <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                <a href="https://core.ac.uk" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)] transition-colors">
                  CORE
                </a>
                <a href="https://www.semanticscholar.org" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)] transition-colors">
                  Semantic Scholar
                </a>
                <a href="https://arxiv.org" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)] transition-colors">
                  arXiv
                </a>
                <a href="https://archive.org" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)] transition-colors">
                  Archive.org
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' && (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          {toast.type === 'error' && (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          )}
          {toast.type === 'info' && (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          )}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}
    </>
  );
}
