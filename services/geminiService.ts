
import { GoogleGenAI } from "@google/genai";
import { Task } from "../types";

let ai: GoogleGenAI | null = null;
if (process.env.API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

function formatTasksForPrompt(tasks: Task[]): string {
    if (tasks.length === 0) {
        return "No tasks for today.";
    }

    const pendingTasks = tasks.filter(t => !t.completed).map(t => `- ${t.title} (Priority: ${t.priority})`).join('\n');
    const completedTasks = tasks.filter(t => t.completed).map(t => `- ${t.title}`).join('\n');

    let tasksString = "Here is a summary of today's tasks:\n";
    if (pendingTasks.length > 0) {
        tasksString += `\nPending Tasks:\n${pendingTasks}\n`;
    } else {
        tasksString += "\nNo pending tasks.\n";
    }
    if (completedTasks.length > 0) {
        tasksString += `\nCompleted Tasks:\n${completedTasks}\n`;
    }

    return tasksString;
}

export const getAiDailySummary = async (tasks: Task[]): Promise<string> => {
    if (!ai) {
        return "AI features are disabled. Please configure your API key.";
    }

    const tasksInfo = formatTasksForPrompt(tasks);

    const systemInstruction = `You are a productivity assistant.
Based on the list of tasks for today, provide a brief, encouraging, and insightful summary (2-3 sentences).
Highlight what's most important and offer a word of encouragement. Do not just list the tasks.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Today's tasks:\n${tasksInfo}`,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
            }
        });
        
        return response.text;
    } catch (error) {
        console.error("Error fetching AI summary:", error);
        return "There was an issue generating your AI summary. Please try again later.";
    }
};

export const getAiMotivationalQuote = async (): Promise<string> => {
    if (!ai) {
        return "Believe you can and you're halfway there."; // Fallback quote
    }

    const systemInstruction = `You are a source of inspiration. Provide one short, powerful motivational quote.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Give me a motivational quote.",
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.9,
            }
        });
        
        return response.text.trim().replace(/^"|"$/g, ''); // Remove quotes from response
    } catch (error) {
        console.error("Error fetching AI quote:", error);
        return "The only way to do great work is to love what you do."; // Fallback quote
    }
};