import { GoogleGenAI, Type } from "@google/genai";

// Helper to get AI client lazily
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  // If no key is present, throw immediately to trigger fallback
  if (!apiKey || apiKey.includes("YOUR_API_KEY")) { 
    throw new Error("API Key missing or invalid");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Parses a natural language string into structured expense data.
 * Fallback: Regex extraction.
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
      Extract expense details from: "${input}".
      Context friends: ${JSON.stringify(existingFriends)}.
      Return JSON: { description: string, amount: number, payerName: string | null }.
      If payer matches a friend, use that name. If 'me' or 'I', payerName is null.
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
    if (!text) throw new Error("Empty AI response");
    return JSON.parse(text);

  } catch (error) {
    console.warn("AI Parse Failed, using fallback logic:", error);
    
    // --- Fallback Logic (Regex) ---
    // Extract first number as amount
    const amountMatch = input.match(/(\d+(\.\d+)?)/);
    const amount = amountMatch ? parseFloat(amountMatch[0]) : 0;
    
    // Remove the number to get description
    let description = input.replace(/(\d+(\.\d+)?)/, '').trim();
    // Remove common currencies words if present
    description = description.replace(/(جنية|جنيه|ريال|دولار|le|egp|\$)/gi, '').trim();
    if (!description) description = "مصروف بدون وصف";

    // Try to find a friend's name in the text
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
 * Fallback: Random static advice.
 */
export const getSpendingAdvice = async (
  total: number,
  currency: string
): Promise<string> => {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `We spent ${total} ${currency}. One short funny Arabic comment.`,
        });
        return response.text || "";
    } catch (e) {
        // Fallback messages
        const messages = [
            "خربناها صرف يا رجالة! 💸",
            "الفلوس بتروح فين؟ 🤔",
            "صحة وهنا على قلوبكم ❤️",
            "أهم حاجة الانبساط (والستر) 😂",
            "ربنا يرزقنا من واسع 🙌"
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }
}

/**
 * Generates packing checklist.
 * Fallback: Static comprehensive list.
 */
export const getPackingListSuggestions = async (
  activity: string
): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const prompt = `Packing list for "${activity}" (5-8 items) in Arabic. JSON Array of strings.`;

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
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);
  } catch (error) {
    console.warn("AI Checklist Failed, using fallback:", error);
    // Generic fallback list
    return [
        "شاحن الموبايل والباور بانك",
        "محفظة وفلوس كاش",
        "نظارة شمسية",
        "ملابس مريحة",
        "أدوات العناية الشخصية",
        "سماعات الأذن",
        "زجاجة مياه",
        "سناكس للطريق"
    ];
  }
};

/**
 * Generates itinerary.
 * Fallback: Generic 1-day plan.
 */
export const getItinerarySuggestions = async (
  destination: string
): Promise<{ time: string; activity: string; location?: string }[]> => {
  try {
    const ai = getAiClient();
    const prompt = `1-day itinerary for "${destination}" (4 items). JSON array: {time, activity, location?}. Arabic.`;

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
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);
  } catch (error) {
    console.warn("AI Itinerary Failed, using fallback:", error);
    // Generic fallback itinerary
    return [
        { time: "09:00 ص", activity: "الفطار في مكان رايق", location: "وسط البلد" },
        { time: "11:00 ص", activity: "جولة وتمشية واستكشاف", location: destination || "المنطقة السياحية" },
        { time: "02:00 م", activity: "الغداء وأكلة محلية", location: "مطعم مشهور" },
        { time: "06:00 م", activity: "قعدة مسائية ومشروبات", location: "كافيه أو كورنيش" }
    ];
  }
};