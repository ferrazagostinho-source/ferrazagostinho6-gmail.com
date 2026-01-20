
import { GoogleGenAI, Type } from "@google/genai";
import { Attachment, AttachmentType, GeminiAnalysis } from "../types";

// Always use named parameter for apiKey and use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMeeting = async (content: string, attachments: Attachment[]): Promise<GeminiAnalysis> => {
  // Use gemini-3-pro-preview for complex reasoning tasks.
  const model = 'gemini-3-pro-preview';
  
  // Prepare prompts for attachments description
  const attachmentContext = attachments.map(a => `- ${a.name} (${a.type})`).join('\n');
  
  const prompt = `
    Analyze the following meeting notes and attachments context.
    
    NOTES:
    ${content}
    
    ATTACHMENTS:
    ${attachmentContext}
    
    Please provide:
    1. A concise summary.
    2. A list of specific action items with owners if mentioned.
    3. Key insights or strategic takeaways.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          actionItems: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          keyInsights: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          }
        },
        required: ["summary", "actionItems", "keyInsights"]
      }
    }
  });

  // Access .text property directly (not a method).
  const text = response.text;
  return text ? JSON.parse(text) : { summary: '', actionItems: [], keyInsights: [] };
};

export const describeImage = async (base64Data: string, mimeType: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: "Describe this image in the context of a business meeting or presentation. What are the key visual points?" }
      ]
    }
  });
  // Access .text property directly.
  return response.text || "No description available.";
};

export const analyzeExcelData = async (jsonString: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze this spreadsheet data (in JSON format) and provide 3-5 high-level business insights or trends. Keep it professional and concise.\n\nDATA:\n${jsonString}`
  });
  // Access .text property directly.
  return response.text || "Could not analyze spreadsheet data.";
};
