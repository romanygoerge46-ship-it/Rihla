import { GoogleGenAI } from "@google/genai";

// Helper to get AI client lazily
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey.includes("YOUR_API_KEY")) { 
    throw new Error("API Key missing or invalid");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to clean AI response (remove Markdown backticks)
const cleanJsonText = (text: string): string => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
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
    // Using simple JSON instruction instead of strict schema for speed and reliability
    const prompt = `
      Analyze this Egyptian Arabic expense text: "${input}"
      Friends Context: ${JSON.stringify(existingFriends)}
      
      Return ONLY a raw JSON object (no markdown) with keys:
      - description (string): item bought (remove price/names)
      - amount (number): cost
      - payerName (string|null): name from friends list if mentioned. If "me/ana", null.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" } 
    });

    const text = cleanJsonText(response.text || "{}");
    return JSON.parse(text);

  } catch (error) {
    console.warn("AI Parse Error:", error);
    
    // --- Fallback Logic ---
    const amountMatch = input.match(/(\d+(\.\d+)?)/);
    const amount = amountMatch ? parseFloat(amountMatch[0]) : 0;
    
    let description = input.replace(/(\d+(\.\d+)?)/, '').trim();
    description = description.replace(/(جنية|جنيه|ريال|دولار|le|egp|\$)/gi, '').trim();
    if (!description) description = "مصروف";

    let payerName = null;
    for (const friend of existingFriends) {
      if (input.toLowerCase().includes(friend.toLowerCase())) {
        payerName = friend;
        break;
      }
    }
    return { description, amount, payerName };
  }
};

/**
 * Generates spending advice.
 */
export const getSpendingAdvice = async (
  total: number,
  currency: string
): Promise<string> => {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `We spent ${total} ${currency}. Write ONE short, sarcastic, funny Egyptian slang sentence about this.`,
        });
        return response.text || "";
    } catch (e) {
        return "الميزانية بتستغيث! 😂";
    }
}

/**
 * Generates packing checklist.
 */
export const getPackingListSuggestions = async (
  activity: string
): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const prompt = `
      List 6 essential packing items for: "${activity}".
      Context: Egypt/Travel.
      Return ONLY a raw JSON array of strings (Arabic).
      Example: ["كريم واقي شمس", "باور بانك"]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = cleanJsonText(response.text || "[]");
    return JSON.parse(text);
  } catch (error) {
    console.warn("AI Checklist Error:", error);
    return ["شاحن", "فلوس كاش", "نظارة شمس", "ملابس خفيفة", "سماعات", "بطاقة هوية"];
  }
};

/**
 * Generates itinerary with SPECIFIC locations.
 */
export const getItinerarySuggestions = async (
  destination: string
): Promise<{ time: string; activity: string; location?: string }[]> => {
  try {
    const ai = getAiClient();
    
    const prompt = `
      Act as an expert local tour guide in "${destination}".
      Create a 1-day itinerary (4 items).
      
      RULES:
      1. YOU MUST USE REAL NAMES of places (Restaurants, Cafes, Landmarks, Beaches).
      2. Do NOT say "Dinner at a nice place". Say "Dinner at [Real Restaurant Name]".
      3. Do NOT say "Walk on the beach". Say "Walk on [Specific Beach Name]".
      4. Language: Egyptian Arabic.
      
      Return ONLY a raw JSON array of objects:
      [
        { "time": "10:00 ص", "activity": "Detailed activity description", "location": "Specific Place Name" }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = cleanJsonText(response.text || "[]");
    const data = JSON.parse(text);
    
    // Validate data structure slightly to avoid UI crashes
    if (!Array.isArray(data)) throw new Error("Invalid format");
    return data;

  } catch (error) {
    console.warn("AI Itinerary Error:", error);
    return [
        { time: "09:00 ص", activity: `فطار مصري أصيل`, location: `${destination} - وسط البلد` },
        { time: "12:00 م", activity: "جولة في الأماكن السياحية", location: "أشهر المعالم" },
        { time: "05:00 م", activity: "تمشية وقت الغروب", location: "الكورنيش / الممشى" },
        { time: "09:00 م", activity: "عشاء وسهرة", location: "مطعم مشهور" }
    ];
  }
};