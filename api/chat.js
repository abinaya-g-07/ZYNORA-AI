
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed."
        });
    }

    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please enter a valid message."
            });
        }

        const safeHistory = Array.isArray(history)
            ? history.slice(-10).filter(item =>
                ["user", "model"].includes(item.role) &&
                typeof item.text === "string"
            )
            : [];

        const contents = [
            ...safeHistory.map(item => ({
                role: item.role,
                parts: [{ text: item.text }]
            })),
            {
                role: "user",
                parts: [{ text: message.trim() }]
            }
        ];

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents,
            config: {
                systemInstruction:
                    "You are ZYNORA AI, a friendly AI coding assistant. Help users with general questions, programming, debugging and corrected code. Explain clearly and never pretend you executed code."
            }
        });

        return res.status(200).json({
            reply: response.text
        });

    } catch (error) {
        console.error("ZYNORA ERROR:", error);

        return res.status(500).json({
            error: "ZYNORA couldn't respond. Please try again."
        });
    }
}
