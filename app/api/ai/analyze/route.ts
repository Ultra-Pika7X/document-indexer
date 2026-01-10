
import { NextRequest, NextResponse } from 'next/server';
import { AIService } from '@/app/lib/ai/service';

export async function POST(request: NextRequest) {
    try {
        const { text, title } = await request.json();

        if (!text && !title) {
            return NextResponse.json({ error: 'Text content or title is required' }, { status: 400 });
        }

        // Combine title and text for better context if available
        const context = `${title ? title + '.\n' : ''}${text || ''}`;

        // Parallel execution if we add more complex tasks
        const summaryPromise = AIService.summarize(context);
        const keywords = AIService.extractKeywords(context);

        const summary = await summaryPromise;

        return NextResponse.json({
            summary,
            keywords
        });

    } catch (error) {
        console.error('AI Analysis API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
