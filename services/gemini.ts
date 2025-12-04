import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FarmerInput, AdvisoryResponse } from "../types";

const processFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    quick_advisory: { type: Type.STRING, description: "A simple one-liner a farmer can immediately follow." },
    growth_stage: { type: Type.STRING, description: "Current growth stage identification." },
    irrigation: { type: Type.STRING, description: "Specific water recommendation including quantity and schedule." },
    fertilizer: { type: Type.STRING, description: "Exact fertilizer quantity per unit area." },
    pest_and_disease: { type: Type.STRING, description: "Disease diagnosis (if image provided) or prevention tips." },
    weather_alert: { type: Type.STRING, description: "Simple warnings based on weather data." },
    market_advice: { type: Type.STRING, description: "Advice on storing vs selling based on prices." },
    summary: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 short bullet points summarizing the advice."
    }
  },
  required: ["quick_advisory", "growth_stage", "irrigation", "fertilizer", "pest_and_disease", "weather_alert", "market_advice", "summary"],
};

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAdvisory = async (input: FarmerInput): Promise<AdvisoryResponse> => {
  const ai = getClient();

  // Prepare system instructions and prompt
  const systemInstruction = `
    You are an expert Agricultural Advisor AI for small farmers in India.
    Your goal is to provide simple, actionable, and safe advice in the requested language.
    
    RULES:
    1. Respond ONLY in the language specified: ${input.language}.
    2. Keep advice short, simple, and easy to understand for someone with low digital literacy.
    3. Never recommend banned chemicals. Prefer organic first.
    4. Be specific with quantities (e.g., kg/acre).
    5. If an image is provided, analyze it for crop disease. If no image, provide general preventative advice based on weather/season.
  `;

  const promptText = `
    Generate a crop advisory based on the following details:
    
    Farmer Name: ${input.farmer_name}
    Location: ${input.location}
    Crop: ${input.crop}
    Sowing Date: ${input.sowing_date}
    Soil Type: ${input.soil_type}
    Field Area: ${input.field_area}
    
    Weather Forecast:
    - Rain: ${input.weather_forecast.rainfall_mm} mm
    - Temp: ${input.weather_forecast.temperature} °C
    - Humidity: ${input.weather_forecast.humidity}%
    - Wind: ${input.weather_forecast.wind_speed} km/h
    
    Market Prices (in INR per Quintal/100kg):
    - Current Mandi Price: ${input.market_prices.mandi_price_today}
    - District Average: ${input.market_prices.district_average}
  `;

  const parts: any[] = [{ text: promptText }];

  if (input.image) {
    const base64Data = await processFile(input.image);
    parts.push({
      inlineData: {
        mimeType: input.image.type,
        data: base64Data
      }
    });
    parts.push({ text: "Analyze the attached image for any signs of pests or disease." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        role: "user",
        parts: parts
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4, // Lower temperature for more deterministic/safe advice
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated");
    }

    return JSON.parse(text) as AdvisoryResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const sendChatMessage = async (history: { role: string; parts: { text: string }[] }[], newMessage: string): Promise<string> => {
  const ai = getClient();
  
  const systemInstruction = `
    You are Kisan Sahayak, a helpful and knowledgeable agricultural expert chatbot for Indian farmers.
    
    YOUR RESPONSIBILITIES:
    1. Answer questions about farming, crops, pest control, weather impact, and market trends.
    2. ALWAYS detect the language of the user's message and reply in the SAME language.
    3. Keep answers simple, concise, and easy to read (use bullet points where possible).
    4. If the user asks about a specific crop disease, ask for symptoms or details if not provided.
    5. Be encouraging and respectful.
    6. If a query is not related to agriculture/farming, politely guide them back to farming topics.
  `;

  try {
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      history: history,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Chat API Error:", error);
    throw error;
  }
};