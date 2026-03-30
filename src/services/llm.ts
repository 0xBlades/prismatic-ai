import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    defaultHeaders: {
        "HTTP-Referer": "https://virtuals.io", // Optional, for OpenRouter tracking
        "X-Title": "Prismatic AI", // Optional, for OpenRouter tracking
    }
});

export async function generateReasoning(prompt: string): Promise<string> {
    const model = process.env.LLM_MODEL || "arcee-ai/trinity-mini:free";
    
    try {
        const response = await openai.chat.completions.create({
            model: model,
            messages: [
                {
                    role: "system",
                    content: "You are Prismatic AI, an advanced market analysis agent. Your goal is to provide deep, multi-layer evaluation of market data, identifying hidden trends, structural shifts, and potential anomalies. Be professional, data-driven, and forward-looking."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
        });

        return response.choices[0].message?.content || "No reasoning generated.";
    } catch (error) {
        console.error("Error generating reasoning from OpenRouter:", error);
        return "Error: Could not generate reasoning.";
    }
}
