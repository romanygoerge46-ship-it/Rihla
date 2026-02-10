import { GoogleGenAI, Type } from "@google/genai";

// Helper to get AI client lazily to avoid top-level crashes
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Parses a natural language string into structured expense data.
 */
export const parseExpenseWithAI = async (
  input: string,
  existingFriends: string[]
): Promise<{
  description: string;
  amount: number;
  payerName: string | null;
  error?: string;
}> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Extract expense details from the following text: "${input}".
      
      Existing friends list: ${JSON.stringify(existingFriends)}.
      
      If the payer is mentioned and matches closely to an existing friend, use that name. 
      If the payer is me/I, or not specified, leave payerName null.
      If a new name is mentioned, return that name.
      
      Return JSON with description, amount (number), and payerName (string or null).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            payerName: { type: Type.STRING, nullable: true },
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Parse Error:", error);
    return { description: "", amount: 0, payerName: null, error: "فشل في تحليل النص، يرجى المحاولة يدوياً." };
  }
};

/**
 * Generates a fun summary or advice about the spending.
 */
export const getSpendingAdvice = async (
  total: number,
  currency: string
): Promise<string> => {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `We just spent ${total} ${currency} on an outing. Give a very short, funny, 1-sentence comment in Arabic about this spending (e.g., "Worth it!" or "We are broke now").`,
        });
        return response.text || "";
    } catch (e) {
        return "";
    }
}

/**
 * Generates a packing checklist based on destination or activity.
 */
export const getPackingListSuggestions = async (
  activity: string
): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Generate a packing list of 5-8 essential items for a group trip to/for: "${activity}".
      Return ONLY a JSON array of strings (Arabic). 
      Example: ["شاحن موبايل", "نظارة شمس", "ملابس بحر"]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Checklist Error:", error);
    return [];
  }
};

/**
 * Generates a 1-day itinerary based on location/vibe.
 */
export const getItinerarySuggestions = async (
  destination: string
): Promise<{ time: string; activity: string; location?: string }[]> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Create a simple 1-day itinerary for a trip to: "${destination}".
      Provide 4-6 items suitable for a group of friends.
      Return JSON array of objects with:
      - time (string, e.g., "10:00 ص")
      - activity (string, Arabic description)
      - location (string, optional place name)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING },
              activity: { type: Type.STRING },
              location: { type: Type.STRING, nullable: true }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Itinerary Error:", error);
    return [];
  }
};