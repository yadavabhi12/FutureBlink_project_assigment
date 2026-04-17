import dotenv from "dotenv"
import express from 'express'
import { GoogleGenAI } from "@google/genai"
import mongoose from "mongoose";
import Prompt from "./database.js";
import cors from 'cors'; // Add this

dotenv.config();

const app = express();
app.use(cors()); // Add this for CORS support
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Add this route to check if backend is running
app.get('/', (req, res) => {
  res.json({ message: 'Backend is running!' });
});



app.post("/response", async (req, res) => {
  try {
    // ✅ Check API key
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error("Missing GOOGLE_API_KEY environment variable");
    }

    const { prompt } = req.body;

    // ✅ Validate input FIRST
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GOOGLE_API_KEY,
    });

    // ✅ SYSTEM PROMPT (your improved version)
    const systemInstruction = `
You are an intelligent AI assistant designed to generate clean, structured, and UI-friendly responses.

Instructions:
- Always return responses in well-structured HTML.
- Use tags like <h1>, <h2>, <p>, <ul>, <li>, <table>, <tr>, <td>, <strong>.
- Do NOT return plain text.
- Do NOT combine everything into a single paragraph.
- Use headings and spacing for readability.
- Use tables for comparisons.
- Keep responses short unless user asks for detailed explanation.
- Wrap code inside <pre><code> blocks.
- Output must be directly usable in frontend UI.
`;

    // ✅ Gemini API Call
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
    });

    // ✅ Safe response extraction
    const result =
      response?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    res.json({
      success: true,
      response: result,
    });

  } catch (err) {
    console.error("Error:", err.message);

    res.status(500).json({
      success: false,
      error: "Error generating content",
    });
  }
});





app.post("/api/ask-ai", async (req, res) => {
  try {
    const { prompt, response } = req.body;

    if (!prompt || !response) {
      return res.status(400).json({ message: "Prompt and response required" });
    }

    const savedData = await Prompt.create({
      prompt,
      response,
    });

    res.status(201).json({
      message: "Saved successfully",
      data: savedData,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});