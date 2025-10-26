export enum Priority {
  Critical = 'Critical',
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id?: number;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  priority: Priority;
  category: string;
  completed: boolean;
  createdAt: number; // timestamp
  reminder?: number; // minutes before due time
}

export type View = 'today' | 'schedule' | 'analytics' | 'assistant' | 'motivation';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}