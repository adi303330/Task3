
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { SendIcon, SparklesIcon } from './icons';
import { AI_SUGGESTIONS } from '../constants';
import { Task, Priority } from '../types';
import { db } from '../services/db';
import { addTaskTool, getTasksTool, deleteTaskTool } from '../services/aiTools';
import { cancelNotification } from '../services/notificationService';

interface AiAssistantProps {
    onTaskAction: () => void;
    currentDate: Date;
}

interface Message {
    role: 'user' | 'model';
    parts: Part[];
}

const AiAssistant: React.FC<AiAssistantProps> = ({ onTaskAction, currentDate }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const aiRef = useRef<GoogleGenAI | null>(null);

    useEffect(() => {
        if (process.env.API_KEY) {
            aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
        }
    }, []);

    useEffect(() => {
        // Reset messages on date change for a fresh context
        setMessages([]);
    }, [currentDate]);


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    const getMessageText = (message: Message) => {
      return message.parts.map(part => part.text || '').join('');
    }

    const handleSendMessage = async (messageText: string) => {
        if (!aiRef.current || !messageText.trim()) return;

        setIsLoading(true);
        const userMessage: Message = { role: 'user', parts: [{ text: messageText }] };
        let currentMessages = [...messages, userMessage];
        setMessages(currentMessages);
        setInput('');

        try {
            const systemInstruction = `You are a helpful assistant for a task management app. Today's date is ${currentDate.toLocaleDateString()}. When asked to get tasks, if no date is specified, assume it's for today. If a user wants to delete a task by name, first use getTasks to find its ID, then confirm with the user before calling deleteTask.`;

            let response: GenerateContentResponse;
            let keepProcessing = true;
            
            while(keepProcessing) {
                const contents = currentMessages.map(msg => ({ role: msg.role, parts: msg.parts }));

                // FIX: `tools` and `systemInstruction` must be inside a `config` object.
                response = await aiRef.current.models.generateContent({
                    model: 'gemini-2.5-pro',
                    contents: contents,
                    config: {
                        tools: [{ functionDeclarations: [addTaskTool, getTasksTool, deleteTaskTool] }],
                        systemInstruction: systemInstruction,
                    }
                });
                
                const modelResponsePart = response.candidates?.[0]?.content.parts[0];
                if (!modelResponsePart) {
                    throw new Error("Invalid response from model.");
                }

                // Add model's response to history
                const modelMessage: Message = { role: 'model', parts: [modelResponsePart] };
                currentMessages = [...currentMessages, modelMessage];
                setMessages(currentMessages);

                if (modelResponsePart.functionCall) {
                    const fc = modelResponsePart.functionCall;
                    let toolResult;

                    if (fc.name === 'addTask') {
                        // FIX: Cast function call arguments to their expected types.
                        const task: Omit<Task, 'id'> = {
                            title: fc.args.title as string,
                            description: fc.args.description as string,
                            date: (fc.args.date as string) || new Date().toISOString().split('T')[0],
                            time: fc.args.time as string,
                            priority: (fc.args.priority as Priority) || Priority.Medium,
                            category: (fc.args.category as string) || 'Personal',
                            completed: false,
                            createdAt: Date.now(),
                        };
                        const newId = await db.tasks.add(task as Task);
                        toolResult = { result: `Task added successfully with ID: ${newId}` };
                        onTaskAction();
                    } else if (fc.name === 'getTasks') {
                        const dateToFilter = fc.args.date || new Date().toISOString().split('T')[0];
                        let tasks = await db.tasks.where('date').equals(dateToFilter as string).toArray();

                        if (fc.args.priority) tasks = tasks.filter(task => task.priority === fc.args.priority);
                        if (fc.args.category) tasks = tasks.filter(task => task.category === fc.args.category);
                        if (typeof fc.args.completed === 'boolean') tasks = tasks.filter(task => task.completed === fc.args.completed);
                        
                        toolResult = { result: tasks.length > 0 ? JSON.stringify(tasks.map(({id, title, priority, completed}) => ({id, title, priority, completed})), null, 2) : "No tasks found for that criteria." };
                    
                    } else if (fc.name === 'deleteTask') {
                        const taskId = fc.args.taskId as number;
                        if (typeof taskId === 'number') {
                            await db.tasks.delete(taskId);
                            cancelNotification(taskId);
                            toolResult = { result: `Task with ID ${taskId} has been deleted successfully.` };
                            onTaskAction();
                        } else {
                            toolResult = { result: `Invalid task ID provided.` };
                        }
                    } else {
                        toolResult = { result: `Unknown function call: ${fc.name}` };
                    }
                    
                    // FIX: The `Part` for a tool response should use `functionResponse`, not `toolResponse`.
                    const toolResponsePart: Part = {
                        functionResponse: {
                            name: fc.name,
                            response: toolResult,
                        }
                    };
                    const toolMessage: Message = { role: 'user', parts: [toolResponsePart]};
                    currentMessages = [...currentMessages, toolMessage];
                    setMessages(currentMessages);

                } else {
                    keepProcessing = false;
                }
            }

        } catch (error) {
            console.error('AI Assistant Error:', error);
            const errorMessage: Message = { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!process.env.API_KEY) {
        return (
            <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg">
                API Key not configured. Please set up your environment variable to use the AI Assistant.
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full bg-gray-50 pb-16">
            <header className="p-4 border-b bg-white">
                <h1 className="text-xl font-bold text-gray-800 flex items-center">
                    <SparklesIcon className="w-6 h-6 mr-2 text-indigo-600" />
                    AI Assistant
                </h1>
                <p className="text-sm text-gray-500">I can help you manage your tasks. Try asking me to "add a task" or "show my tasks for tomorrow".</p>
            </header>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.filter(msg => msg.parts.some(p => p.text)).map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800 shadow-sm'}`}>
                            <p className="whitespace-pre-wrap">{getMessageText(msg)}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                         <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-white text-gray-800 shadow-sm">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t">
                 <div className="flex flex-wrap gap-2 mb-2">
                    {messages.length === 0 && AI_SUGGESTIONS.map(suggestion => (
                        <button key={suggestion} onClick={() => handleSendMessage(suggestion)} className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-full hover:bg-gray-300">
                            {suggestion}
                        </button>
                    ))}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything about your tasks..."
                        className="flex-1 w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={isLoading}
                    />
                    <button type="submit" className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:bg-indigo-300" disabled={isLoading || !input.trim()}>
                        <SendIcon className="w-6 h-6" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AiAssistant;