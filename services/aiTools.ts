import { FunctionDeclaration, Type } from "@google/genai";
import { Priority } from "../types";

export const addTaskTool: FunctionDeclaration = {
  name: "addTask",
  description: "Adds a new task to the user's schedule. The date should be in YYYY-MM-DD format.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "The title of the task. (e.g., 'Buy groceries')",
      },
      description: {
        type: Type.STRING,
        description: "A longer description for the task. (e.g., 'Milk, bread, and eggs')",
      },
      date: {
        type: Type.STRING,
        description: "The date for the task in YYYY-MM-DD format. (e.g., '2024-07-28')",
      },
      time: {
        type: Type.STRING,
        description: "The time for the task in HH:mm format. (e.g., '14:30')",
      },
      priority: {
        type: Type.STRING,
        description: "The priority of the task.",
        enum: Object.values(Priority),
      },
      category: {
        type: Type.STRING,
        description: "The category of the task. (e.g., 'Shopping', 'Work')",
      },
    },
    required: ["title", "date", "priority", "category"],
  },
};

export const getTasksTool: FunctionDeclaration = {
    name: "getTasks",
    description: "Gets a list of tasks based on specified criteria, including their unique IDs. If no date is provided, it defaults to today.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            date: {
                type: Type.STRING,
                description: "The date to filter tasks by, in YYYY-MM-DD format. (e.g., '2024-07-28')",
            },
            priority: {
                type: Type.STRING,
                description: "The priority to filter tasks by.",
                enum: Object.values(Priority),
            },
            category: {
                type: Type.STRING,
                description: "The category to filter tasks by. (e.g., 'Work')",
            },
            completed: {
                type: Type.BOOLEAN,
                description: "The completion status to filter tasks by.",
            }
        },
    }
};

export const deleteTaskTool: FunctionDeclaration = {
  name: "deleteTask",
  description: "Deletes a task from the user's schedule based on its unique ID. To get the ID, you may need to use the getTasks tool first.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      taskId: {
        type: Type.NUMBER,
        description: "The unique ID of the task to be deleted.",
      },
    },
    required: ["taskId"],
  },
};


export const aiTools = [
    addTaskTool,
    getTasksTool,
    deleteTaskTool
];