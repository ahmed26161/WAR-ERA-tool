import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint for analyzing War Era reports
app.post("/api/analyze", async (req, res) => {
  try {
    const { countries, mus } = req.body;

    if (!countries || !Array.isArray(countries)) {
      return res.status(400).json({ error: "Invalid countries data" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "Gemini API is not configured. Please add GEMINI_API_KEY to secrets.",
      });
    }

    // Prepare text prompt with the tables formatted
    let countryTableText = countries
      .map(
        (c) =>
          `- ${c.name}: Daily Damage = ${c.dailyDamage || 0}, Top Daily Damage = ${
            c.topDailyDamage || 0
          }, Pilled Players = ${c.pilledPlayers || 0}, War Players = ${c.warPlayers || 0}`
      )
      .join("\n");

    let muTableText = (mus || [])
      .map(
        (m, idx) =>
          `${idx + 1}. ${m.name}: Daily Damage = ${m.dailyDamage || 0}, Top Daily Damage = ${
            m.topDailyDamage || 0
          }, Pilled Players = ${m.pilledPlayers || 0}, War Players = ${m.warPlayers || 0}`
      )
      .join("\n");

    const systemInstruction = `You are an elite war general and data analyst for the game "War Era" (حرب العصور).
Your task is to analyze the daily report data provided by the user.
The analysis must be professional, highly strategic, and written in elegant Arabic (اللغة العربية الفصحى) as requested by the user, with a professional military tone.

Focus on:
1. Overview performance of the countries (تحليل أداء الدول) and how close they are to their top historical daily damage.
2. Participation efficiency: analyze the ratio of pilled players to active war players (نسبة تفعيل الحبوب).
3. Military Unit (MU) Breakdown (تحليل الوحدات العسكرية): Highlight top performing MUs, identify MUs that are lagging, and evaluate their damage contribution.
4. Actionable military recommendations (توصيات استراتيجية) to maximize damage and pill engagement.

Keep the language clean, direct, and authoritative, and structure it beautifully with clear sections.`;

    const prompt = `Please analyze this War Era daily report data:

### Country Data (بيانات الدول):
${countryTableText}

### Military Units Data (بيانات الوحدات العسكرية - مرتبة من الأقوى للأضعف):
${muTableText}

Analyze the stats, evaluate the performance, calculate overall pill activation rates (إجمالي نسبة تفعيل الحبوب), compare current daily damage against historical top damage, and offer detailed tactical recommendations. Make the response highly motivating and professional in Arabic.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze data" });
  }
});

// Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
