
import { Category, Priority } from './types';

export const PRIORITY_COLORS: { [key in Priority]: string } = {
  [Priority.Critical]: 'border-red-500 bg-red-50',
  [Priority.High]: 'border-amber-500 bg-amber-50',
  [Priority.Medium]: 'border-indigo-500 bg-indigo-50',
  [Priority.Low]: 'border-gray-400 bg-gray-50',
};

export const PRIORITY_TEXT_COLORS: { [key in Priority]: string } = {
  [Priority.Critical]: 'text-red-600',
  [Priority.High]: 'text-amber-600',
  [Priority.Medium]: 'text-indigo-600',
  [Priority.Low]: 'text-gray-600',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', color: 'bg-blue-500' },
  { id: 'personal', name: 'Personal', color: 'bg-green-500' },
  { id: 'health', name: 'Health', color: 'bg-red-500' },
  { id: 'learning', name: 'Learning', color: 'bg-yellow-500' },
  { id: 'shopping', name: 'Shopping', color: 'bg-purple-500' },
];

export const AI_SUGGESTIONS = [
  "Schedule my day",
  "What's urgent?",
  "Analyze my productivity",
  "Suggest break times",
];
