
const HF_API_URL = "https://api-inference.huggingface.co/models/facebook/bart-large-cnn";
// Fallback or user-provided key should be handled via ENV variables in production.
// For now, we will handle the API call structure. We might need a key for reliable access.

export interface AIAnalysisResult {
    summary?: string;
    keywords?: string[];
    error?: string;
}

export class AIService {

    /**
     * Summarizes the provided text using a summarization model.
     * Defaults to using Hugging Face's free inference API with a specialized model.
     */
    public static async summarize(text: string): Promise<string | null> {
        if (!text || text.length < 50) return null;

        // Truncate to avoid token limits (approx 1024 tokens usually ~3000 chars safely)
        const content = text.substring(0, 3000);

        try {
            // Note: In a real app, use process.env.HF_API_KEY
            // Without a key, this is rate-limited but often works for testing.
            const response = await fetch(HF_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    // "Authorization": `Bearer ${process.env.HF_API_KEY}` 
                },
                body: JSON.stringify({ inputs: content }),
            });

            if (!response.ok) {
                console.warn("AI Service Error:", await response.text());
                return null;
            }

            const result = await response.json();
            // HF summarization usually returns [{ summary_text: "..." }]
            if (Array.isArray(result) && result[0]?.summary_text) {
                return result[0].summary_text;
            }

            return null;
        } catch (error) {
            console.error("AI Summarization failed:", error);
            return null;
        }
    }

    /**
     * Extracts keywords using a simple heuristic or a lightweight model.
     * For 'free' usage without complex model calls, we can start with a 
     * TF-IDF style local extraction or regex-based extraction if API fails.
     */
    public static extractKeywords(text: string): string[] {
        if (!text) return [];

        // Simple local fallback for keywords to save API calls / be faster
        const stopWords = new Set(['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
        const words = text.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter(w => w.length > 4 && !stopWords.has(w));

        const frequency: Record<string, number> = {};
        words.forEach(w => frequency[w] = (frequency[w] || 0) + 1);

        return Object.entries(frequency)
            .sort((a, b) => b[1] - a[1]) // Sort by frequency
            .slice(0, 8)                 // Top 8
            .map(([word]) => word);
    }
}
