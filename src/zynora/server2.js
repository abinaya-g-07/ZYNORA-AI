
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

if (!process.env.GEMINI_API_KEY) {
    console.error("Gemini API key is missing. Check your .env file.");
    process.exit(1);
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.get("/", (req, res) => {
    res.send("ZYNORA AI backend is running!");
});

app.post("/api/chat", async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const safeHistory = Array.isArray(history)
            ? history.slice(-12).filter(item =>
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
            model: "gemini-2.5-flash",
            contents,
            config: {
                systemInstruction: `
You are ZYNORA AI, a friendly and intelligent AI coding assistant.

Your abilities:
- Answer general questions naturally.
- Explain HTML, CSS, JavaScript and programming.
- Find and explain errors in code provided by users.
- Suggest corrected code and explain the solution.
- Be friendly, clear and helpful.
- Never pretend that you executed code when you did not.
`
            }
        });

        res.json({
            reply: response.text || "I couldn't generate a response. Please try again."
        });

    } catch (error) {
        console.error("Gemini error:", error.message);

        res.status(500).json({
            error: "ZYNORA couldn't respond right now. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`ZYNORA AI backend running at http://localhost:${PORT}`);
});
