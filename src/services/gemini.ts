import { GoogleGenAI, Type } from "@google/genai";
import { TaskPriority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface ExtractedTask {
  title: string;
  description: string;
  priority: TaskPriority;
  tags: string[];
  estimatedTime: number;
}

export const processBrainDump = async (text: string): Promise<ExtractedTask[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract tasks from the following brain dump text. For each task, provide a title, a brief description, a priority (low, medium, high, critical), relevant tags, and an estimated time in minutes.
    
    Text: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            priority: { 
              type: Type.STRING,
              enum: ["low", "medium", "high", "critical"]
            },
            tags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            estimatedTime: { type: Type.NUMBER }
          },
          required: ["title", "description", "priority", "tags", "estimatedTime"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return [];
  }
};

export const getDailyInsights = async (tasks: any[], sessions: any[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following productivity data and provide 3 actionable insights for tomorrow. Be encouraging but direct.
    
    Tasks Completed: ${tasks.filter(t => t.status === 'done').length}
    Total Focus Time: ${sessions.reduce((acc, s) => acc + s.duration, 0)} minutes
    Tasks Pending: ${tasks.filter(t => t.status !== 'done').length}`,
  });

  return response.text || "Keep up the great work! Tomorrow is a new day to focus.";
};
