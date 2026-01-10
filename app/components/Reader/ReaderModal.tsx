
'use client';

import React, { useState } from 'react';
import { Document } from '@/app/types';
import { ReactReader } from 'react-reader';

interface ReaderModalProps {
    document: Document;
    onClose: () => void;
}

export default function ReaderModal({ document, onClose }: ReaderModalProps) {
    const [location, setLocation] = useState<string | number>(0);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Determine reader type
    const isPdf = document.type === 'pdf' || document.format === 'pdf' || document.previewUrl?.endsWith('.pdf');
    const isEpub = document.type === 'epub' || document.format === 'epub' || document.previewUrl?.endsWith('.epub');

    // Use previewUrl or downloadUrl (prefer preview for streaming if available)
    const url = document.previewUrl || document.downloadUrl;

    if (!url) return null;

    return (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-[var(--bg-tertiary)] rounded-full transition-colors"
                        title="Close Reader"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
                    </button>
                    <div className="min-w-0">
                        <h2 className="font-semibold text-[var(--text-primary)] truncate max-w-md">{document.title}</h2>
                        <p className="text-xs text-[var(--text-muted)]">{document.author}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="p-2 hover:bg-[var(--bg-tertiary)] rounded-md transition-colors hidden md:block"
                        title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            {isFullscreen ? <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" /> : <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}
                        </svg>
                    </button>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary text-xs px-3 py-1.5"
                    >
                        Open External
                    </a>
                </div>
            </div>

            {/* Content Area */}
            <div className={`flex-1 relative bg-[#f5f5fa] dark:bg-[#1a1a1a] overflow-hidden ${isFullscreen ? 'p-0' : 'p-4'}`}>
                <div className={`w-full h-full bg-white shadow-2xl overflow-hidden ${isFullscreen ? 'rounded-none' : 'rounded-lg max-w-5xl mx-auto'}`}>

                    {isPdf ? (
                        <iframe
                            src={url}
                            className="w-full h-full border-0"
                            title="PDF Reader"
                        />
                    ) : isEpub ? (
                        <div className="h-full relative">
                            <ReactReader
                                url={url}
                                location={location}
                                locationChanged={(loc: string | number) => setLocation(loc)}
                                getRendition={(rendition: any) => {
                                    rendition.themes.register('custom', {
                                        body: { color: '#333', background: '#fff', 'font-family': 'Inter, sans-serif' },
                                    });
                                    rendition.themes.select('custom');
                                }}
                            />
                        </div>
                    ) : (
                        <iframe
                            src={url}
                            className="w-full h-full border-0 bg-white"
                            title="Web Reader"
                        />
                    )}

                </div>
            </div>
        </div>
    );
}
