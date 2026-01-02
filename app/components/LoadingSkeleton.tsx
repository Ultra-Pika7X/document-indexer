'use client';

import React from 'react';

interface LoadingSkeletonProps {
    count?: number;
}

export default function LoadingSkeleton({ count = 6 }: LoadingSkeletonProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="doc-card">
                    <div className="flex gap-4">
                        {/* Cover skeleton */}
                        <div className="w-24 h-32 rounded-lg loading-skeleton flex-shrink-0" />

                        {/* Content skeleton */}
                        <div className="flex-1">
                            <div className="h-6 rounded loading-skeleton mb-3 w-3/4" />
                            <div className="h-4 rounded loading-skeleton mb-4 w-1/2" />
                            <div className="flex gap-2 mb-4">
                                <div className="h-6 w-24 rounded-full loading-skeleton" />
                                <div className="h-6 w-16 rounded loading-skeleton" />
                            </div>
                            <div className="space-y-2 mb-4">
                                <div className="h-3 rounded loading-skeleton w-full" />
                                <div className="h-3 rounded loading-skeleton w-4/5" />
                            </div>
                            <div className="flex gap-2">
                                <div className="h-9 w-24 rounded-xl loading-skeleton" />
                                <div className="h-9 w-28 rounded-xl loading-skeleton" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
