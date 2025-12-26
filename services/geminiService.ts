
import { GoogleGenAI } from "@google/genai";
import { Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getPerformanceInsights(tasks: Task[], userName: string) {
  // Map tasks to a summary using available Task properties defined in types.ts
  const taskSummary = tasks.map(t => ({
    title: t.title,
    status: t.status,
    completion: t.completionPercentage,
    deadline: t.deadline,
    hours: t.timeSpent
  }));

  const prompt = `
    Analyze the following productivity data for ${userName}:
    ${JSON.stringify(taskSummary)}

    Please provide:
    1. A professional performance summary (2-3 sentences).
    2. Identification of any delayed tasks or risks.
    3. Suggestions for improvement.
    
    Response should be professional and encouraging. 
    If possible, output in a format that sounds like a senior manager's report.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Access the .text property directly from the response object
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Unable to generate insights at this time.";
  }
}
