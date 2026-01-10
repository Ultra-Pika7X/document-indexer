
'use client';

import React, { useState } from 'react';
import { useDownloads } from '@/app/context/DownloadContext';

export default function DownloadManager() {
    const { downloads, isDownloading, clearCompleted, removeDownload } = useDownloads();
    const [isMinimized, setIsMinimized] = useState(false);

    if (downloads.length === 0) return null;

    const activeDownloads = downloads.filter(d => d.status === 'downloading' || d.status === 'pending').length;
    const completedDownloads = downloads.filter(d => d.status === 'completed').length;

    return (
        <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${isMinimized ? 'w-auto' : 'w-80 md:w-96'}`}>
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg shadow-2xl overflow-hidden backdrop-blur-md">

                {/* Header */}
                <div
                    className="flex items-center justify-between px-4 py-3 bg-[var(--bg-tertiary)] cursor-pointer hover:bg-[var(--accent-primary)]/10 transition-colors"
                    onClick={() => setIsMinimized(!isMinimized)}
                >
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${activeDownloads > 0 ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
                        <h3 className="font-semibold text-sm">
                            Downloads ({activeDownloads} active, {completedDownloads} done)
                        </h3>
                    </div>
                    <button className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                        {isMinimized ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15" /></svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
                        )}
                    </button>
                </div>

                {/* List */}
                {!isMinimized && (
                    <div className="max-h-80 overflow-y-auto">
                        {downloads.length > 0 && (
                            <div className="flex justify-end p-2 border-b border-[var(--border-color)]">
                                <button
                                    onClick={(e) => { e.stopPropagation(); clearCompleted(); }}
                                    className="text-xs text-[var(--accent-primary)] hover:underline"
                                >
                                    Clear Completed
                                </button>
                            </div>
                        )}

                        {downloads.map(item => (
                            <div key={item.id} className="p-3 border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-tertiary)]/50 transition-colors">
                                <div className="flex justify-between items-start mb-1">
                                    <p className="text-sm font-medium line-clamp-1 pr-2" title={item.document.title}>{item.document.title}</p>
                                    <button
                                        onClick={() => removeDownload(item.id)}
                                        className="text-[var(--text-muted)] hover:text-red-500 transition-colors"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-xs px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${item.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                                            item.status === 'error' ? 'bg-red-500/10 text-red-500' :
                                                'bg-blue-500/10 text-blue-500'
                                        }`}>
                                        {item.status}
                                    </span>
                                    {item.status === 'downloading' && (
                                        <span className="text-xs text-[var(--text-muted)]">{Math.round(item.progress)}%</span>
                                    )}
                                </div>

                                {item.status === 'downloading' && (
                                    <div className="h-1 w-full bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                                            style={{ width: `${item.progress}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
