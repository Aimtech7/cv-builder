import { GoogleGenAI } from "@google/genai";
import { AI_CONFIG } from "./config.js";

let aiClientInstance = null;

/**
 * Initializes and returns the shared GoogleGenAI client.
 * Uses lazy initialization to prevent startup crashes if process.env.GEMINI_API_KEY is not set yet.
 */
export function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  if (!aiClientInstance) {
    aiClientInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  return aiClientInstance;
}

/**
 * Safe helper to execute a GoogleGenAI content generation call with fallback
 */
export async function generateAiContent({ prompt, model = AI_CONFIG.textModel, systemInstruction = "", responseMimeType = "application/json" }) {
  const client = getAiClient();

  if (!client) {
    throw new Error("GEMINI_API_KEY is missing in environment.");
  }

  const config = {
    temperature: 0.3,
  };

  if (systemInstruction) {
    config.systemInstruction = systemInstruction;
  }

  if (responseMimeType) {
    config.responseMimeType = responseMimeType;
  }

  try {
    const response = await client.models.generateContent({
      model,
      contents: prompt,
      config,
    });

    const text = response.text || "";
    return text;
  } catch (err) {
    console.error(`Error calling Gemini model (${model}):`, err?.message || err);
    // Try fallback model if main model fails
    if (model !== AI_CONFIG.fallbackModel) {
      console.log(`Retrying with fallback model (${AI_CONFIG.fallbackModel})...`);
      const fallbackResponse = await client.models.generateContent({
        model: AI_CONFIG.fallbackModel,
        contents: prompt,
        config,
      });
      return fallbackResponse.text || "";
    }
    throw err;
  }
}
