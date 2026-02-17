
import { GoogleGenAI } from "@google/genai";

export const analyzeDataset = async (data: any[], columns: string[]) => {
  // Always use process.env.API_KEY directly and create instance inside the function
  if (!process.env.API_KEY) return "API Key not found.";

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const sample = data.slice(0, 10);
  
  const prompt = `
    Analyze this Excel dataset sample and provide smart insights.
    Columns: ${columns.join(", ")}
    Data Sample: ${JSON.stringify(sample)}
    
    Tasks:
    1. Identify key trends or anomalies.
    2. Suggest which 2-3 columns are best for visualization (e.g., 'Total Sales' over 'Date').
    3. Provide a one-paragraph summary of what this data represents.
    
    Format the response in clean Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    // Extract text using the .text property
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not generate insights at this time.";
  }
};
