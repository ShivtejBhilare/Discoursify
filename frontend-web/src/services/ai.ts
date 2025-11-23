import OpenAI from 'openai';

const token = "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";

const client = new OpenAI({
    baseURL: "https://models.inference.ai.azure.com",
    apiKey: token,
    dangerouslyAllowBrowser: true
});

export const generateSummary = async (text: string) => {
    try {
        const response = await client.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert summarizer. Summarize the following discussion transcript and extract key takeaways." },
                { role: "user", content: text }
            ],
            model: "gpt-4o",
            temperature: 0.7,
            max_tokens: 500,
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error("AI Generation Error:", error);
        return "Unable to generate summary at this time.";
    }
};

export const analyzeNews = async (articleContent: string) => {
    try {
        const response = await client.chat.completions.create({
            messages: [
                { role: "system", content: "You are a helpful assistant. Analyze this news article and extract 3-5 key points that are useful for a group discussion. Format as bullet points." },
                { role: "user", content: articleContent }
            ],
            model: "gpt-4o",
            temperature: 0.7,
            max_tokens: 300,
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error("AI Analysis Error:", error);
        return "Unable to analyze news.";
    }
};

export const generateGDTopics = async () => {
    try {
        const response = await client.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert in group discussions. Generate 6 relevant and current group discussion topics based on recent events, technology trends, and current affairs. Return as JSON array with format: [{\"topic\": \"...\", \"context\": \"brief context\"}]" },
                { role: "user", content: "Generate 6 GD topics for today" }
            ],
            model: "gpt-4o",
            temperature: 0.8,
            max_tokens: 800,
        });

        const content = response.choices[0].message.content || '[]';
        try {
            return JSON.parse(content);
        } catch {
            // Fallback if not valid JSON
            return [];
        }
    } catch (error) {
        console.error("Topic Generation Error:", error);
        return [];
    }
};

export const explainTopic = async (topic: string) => {
    try {
        const response = await client.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert educator. Explain this topic in a clear, concise way suitable for group discussion preparation. Include background, key perspectives, and current relevance." },
                { role: "user", content: topic }
            ],
            model: "gpt-4o",
            temperature: 0.7,
            max_tokens: 500,
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error("Explanation Error:", error);
        return "Unable to explain topic.";
    }
};

export const generateKeyPoints = async (topic: string) => {
    try {
        const response = await client.chat.completions.create({
            messages: [
                { role: "system", content: "You are a GD expert. Generate 5-7 key discussion points for this topic. Format as bullet points with clear, actionable insights." },
                { role: "user", content: topic }
            ],
            model: "gpt-4o",
            temperature: 0.7,
            max_tokens: 400,
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error("Key Points Error:", error);
        return "Unable to generate key points.";
    }
};
