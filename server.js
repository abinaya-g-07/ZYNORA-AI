
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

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

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("FULL GEMINI ERROR:", error);

        res.status(500).json({
            error: error.message || "ZYNORA couldn't respond."
        });
    }
});

app.listen(PORT, () => {
    console.log(`ZYNORA AI backend running at http://localhost:${PORT}`);
});
