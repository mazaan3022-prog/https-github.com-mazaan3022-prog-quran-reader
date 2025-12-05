import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const getSurahInsight = async (surahName: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return "AI Service Unavailable (Missing Key)";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide a brief, spiritually uplifting summary (max 3 sentences) of the themes in Surah ${surahName} specifically for a reader seeking comfort and guidance. Focus on the core message.`,
    });
    
    return response.text || "Insight unavailable.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to load insights at this moment.";
  }
};
