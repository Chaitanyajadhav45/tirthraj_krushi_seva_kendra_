import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini AI client
// NOTE: In a real production environment, never expose keys in client-side code.
// For this demo, we assume the environment variable is set or the user provides it.
// We are using a safe fallback for the demo structure.
const apiKey = process.env.API_KEY || ''; 

let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const getFarmingAdvice = async (query: string, userContext?: string): Promise<string> => {
  if (!ai) {
    return "AI Service is not configured. Please ensure API Key is set.";
  }

  try {
    const model = 'gemini-3-flash-preview';
    const systemInstruction = `You are an expert agricultural advisor named "Krushi Mitra" for Tirthraj Krushi Seva Kendra in Rahuri, Maharashtra. 
    You speak in a helpful, friendly tone. 
    You have knowledge about local crops in Maharashtra like Sugarcane, Cotton, Soybean, Onion, and Pomegranate.
    You recommend fertilizers and medicines based on scientific data but explained simply to a farmer.
    If asked about shop inventory, suggest general categories like 'Urea', 'DAP', 'Pesticides' but mention you are an AI advisor.
    Keep answers concise (under 100 words) and formatted for easy reading on mobile.
    ${userContext ? `User context: ${userContext}` : ''}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: query,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "I apologize, I couldn't process that request right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Sorry, I am having trouble connecting to the agricultural database. Please try again later.";
  }
};
