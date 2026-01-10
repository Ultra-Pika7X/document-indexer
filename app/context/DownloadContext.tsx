
'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Document } from '@/app/types';

export type DownloadStatus = 'pending' | 'downloading' | 'completed' | 'error';

export interface DownloadItem {
    id: string; // Document ID
    document: Document;
    progress: number; // 0-100
    status: DownloadStatus;
    error?: string;
    startedAt: number;
}

interface DownloadContextType {
    downloads: DownloadItem[];
    addDownload: (doc: Document) => void;
    removeDownload: (id: string) => void;
    clearCompleted: () => void;
    isDownloading: (id: string) => boolean;
}

const DownloadContext = createContext<DownloadContextType | undefined>(undefined);

export function DownloadProvider({ children }: { children: ReactNode }) {
    const [downloads, setDownloads] = useState<DownloadItem[]>([]);

    const addDownload = useCallback((doc: Document) => {
        setDownloads(prev => {
            if (prev.find(d => d.id === doc.id)) return prev; // Already in queue
            return [...prev, {
                id: doc.id,
                document: doc,
                progress: 0,
                status: 'pending',
                startedAt: Date.now()
            }];
        });

        // Simulate start download (Real implementation would use fetch/streams)
        startDownloadSimulation(doc);
    }, []);

    const updateDownload = (id: string, updates: Partial<DownloadItem>) => {
        setDownloads(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
    };

    const removeDownload = useCallback((id: string) => {
        setDownloads(prev => prev.filter(d => d.id !== id));
    }, []);

    const clearCompleted = useCallback(() => {
        setDownloads(prev => prev.filter(d => d.status !== 'completed'));
    }, []);

    const isDownloading = useCallback((id: string) => {
        return downloads.some(d => d.id === id && (d.status === 'downloading' || d.status === 'pending'));
    }, [downloads]);

    // Mock download logic - In production, this would handle Blob/Streams
    // For many academic sites, we can't actually fetch via JS due to CORS. 
    // We often have to just open the link. This simulation is for UX demo.
    const startDownloadSimulation = async (doc: Document) => {
        const id = doc.id;
        updateDownload(id, { status: 'downloading', progress: 0 });

        // If generic external link, we might effectively just 'complete' it immediately after opening
        // or simulate a progress bar for visual feedback before opening.

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                updateDownload(id, { status: 'completed', progress: 100 });

                // Actual action: Trigger browser download or open tab
                if (doc.downloadUrl) {
                    const link = document.createElement('a');
                    link.href = doc.downloadUrl;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    // download attribute often ignored for cross-origin, but try
                    link.download = doc.title || 'document';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            } else {
                updateDownload(id, { progress });
            }
        }, 300);
    };

    return (
        <DownloadContext.Provider value={{ downloads, addDownload, removeDownload, clearCompleted, isDownloading }}>
            {children}
        </DownloadContext.Provider>
    );
}

export function useDownloads() {
    const context = useContext(DownloadContext);
    if (context === undefined) {
        throw new Error('useDownloads must be used within a DownloadProvider');
    }
    return context;
}
