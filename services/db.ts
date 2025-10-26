import Dexie, { Table } from 'dexie';
import { Task } from '../types';

export class TaskManagerDB extends Dexie {
  tasks!: Table<Task, number>;

  constructor() {
    super('TaskManagerDB');
    // FIX: The database schema must be defined in the constructor of the Dexie subclass.
    // This ensures that the tables and indexes are correctly configured when the database is initialized.
    // Fix: Add type assertion to resolve a TypeScript error where the 'version' method was not found on the subclass instance.
    (this as Dexie).version(1).stores({
      // Primary key and indexed properties
      tasks: '++id, date, priority, category, completed, createdAt',
    });
  }
}

export const db = new TaskManagerDB();
