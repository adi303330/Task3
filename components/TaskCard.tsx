import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { PRIORITY_COLORS, PRIORITY_TEXT_COLORS, DEFAULT_CATEGORIES } from '../constants';
import { MoreVerticalIcon, ClockIcon, BellIcon } from './icons';

interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (id: number) => void;
  onEdit: (task: Task) => void;
}

const formatReminder = (minutes: number | undefined): string | null => {
  if (minutes === undefined) return null;
  if (minutes === 0) return "At time of task";
  if (minutes < 60) return `${minutes}m before`;
  const hours = minutes / 60;
  if (hours < 24) return `${hours}h before`;
  const days = hours / 24;
  return `${days}d before`;
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdate, onDelete, onEdit }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const category = DEFAULT_CATEGORIES.find(c => c.name === task.category) || DEFAULT_CATEGORIES[1];

  const handleToggleComplete = async () => {
    await onUpdate({ ...task, completed: !task.completed });
  };

  const handleDelete = () => {
    // The window.confirm dialog is a blocking operation. By closing the menu first
    // and running the confirm dialog in a timeout, we prevent race conditions with
    // React's render cycle, ensuring the UI updates correctly after deletion.
    setMenuOpen(false);
    setTimeout(() => {
      if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
        onDelete(task.id!);
      }
    }, 0);
  };
  
  const handleEdit = () => {
      onEdit(task);
      setMenuOpen(false);
  }

  const priorityClass = PRIORITY_COLORS[task.priority];
  const priorityTextClass = PRIORITY_TEXT_COLORS[task.priority];
  
  return (
    <div className={`bg-white p-4 rounded-xl shadow-sm border-l-4 transition-opacity duration-300 ${priorityClass} ${task.completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={handleToggleComplete}
            className="mt-1 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <div>
            <p className={`font-semibold text-gray-800 ${task.completed ? 'line-through' : ''}`}>{task.title}</p>
            {task.description && <p className="text-sm text-gray-500 mt-1">{task.description}</p>}
            <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-gray-500">
              {task.time && (
                <div className="flex items-center space-x-1">
                  <ClockIcon className="w-4 h-4" />
                  <span>{task.time}</span>
                </div>
              )}
              {task.reminder !== undefined && task.time && (
                <div className="flex items-center space-x-1">
                  <BellIcon className="w-4 h-4" />
                  <span>{formatReminder(task.reminder)}</span>
                </div>
              )}
               <span className={`${priorityTextClass} font-medium`}>{task.priority}</span>
            </div>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-400 hover:text-gray-600">
            <MoreVerticalIcon className="w-5 h-5" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-10 ring-1 ring-black ring-opacity-5">
              <div className="py-1">
                <button onClick={handleEdit} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Edit</button>
                <button onClick={handleDelete} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          )}
        </div>
      </div>
       <div className="flex justify-end mt-2">
            <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${category.color}`}>
              {task.category}
            </span>
        </div>
    </div>
  );
};

export default TaskCard;