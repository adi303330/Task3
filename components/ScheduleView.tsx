import React, { useState, useMemo } from 'react';
import { Task } from '../types';
import { PRIORITY_COLORS } from '../constants';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

interface ScheduleViewProps {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
}

// A compact task component for the schedule view
const ScheduleTask: React.FC<{ task: Task; onEdit: () => void; onToggleComplete: () => void }> = ({ task, onEdit, onToggleComplete }) => {
    const priorityClass = PRIORITY_COLORS[task.priority].split(' ')[0]; // e.g., 'border-red-500'
    const borderColor = priorityClass.replace('border-', 'border-l-4 ');

    return (
        <div 
            className={`p-2 rounded-md cursor-pointer transition-all hover:shadow-lg ${borderColor} ${task.completed ? 'bg-gray-100 opacity-70' : 'bg-white shadow-sm'}`}
        >
            <div className="flex items-start space-x-2">
                <input 
                    type="checkbox"
                    checked={task.completed}
                    onChange={(e) => {
                        e.stopPropagation(); // prevent opening edit modal
                        onToggleComplete();
                    }}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
                />
                <div onClick={onEdit} className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                        {task.title}
                    </p>
                    {task.time && <p className="text-xs text-gray-500">{task.time}</p>}
                </div>
            </div>
        </div>
    );
};

// Date helpers
const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const formatDateToISO = (date: Date): string => date.toISOString().split('T')[0];

const isSameDay = (d1: Date, d2: Date): boolean => formatDateToISO(d1) === formatDateToISO(d2);

const ScheduleView: React.FC<ScheduleViewProps> = ({ tasks, onUpdateTask, onEditTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const weekStartDate = useMemo(() => {
      const d = new Date(currentDate);
      d.setHours(0, 0, 0, 0); // Normalize time
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday as start of week
      return new Date(d.setDate(diff));
  }, [currentDate]);

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(weekStartDate, i));
  }, [weekStartDate]);

  const tasksByDate = useMemo(() => {
    const groupedTasks: { [key: string]: Task[] } = {};
    weekDates.forEach(date => {
        groupedTasks[formatDateToISO(date)] = [];
    });
    tasks.forEach(task => {
        if (groupedTasks[task.date]) {
            groupedTasks[task.date].push(task);
            groupedTasks[task.date].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
        }
    });
    return groupedTasks;
  }, [tasks, weekDates]);

  const handlePrevWeek = () => setCurrentDate(prev => addDays(prev, -7));
  const handleNextWeek = () => setCurrentDate(prev => addDays(prev, 7));

  const monthYearDisplay = useMemo(() => {
      const start = weekDates[0];
      const end = weekDates[6];
      const startMonth = start.toLocaleString('default', { month: 'long' });
      const endMonth = end.toLocaleString('default', { month: 'long' });
      if (startMonth === endMonth) {
          return `${startMonth} ${start.getFullYear()}`;
      }
      return `${startMonth} ${start.getFullYear()} - ${endMonth} ${end.getFullYear()}`;
  }, [weekDates]);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="p-4 pb-20 flex flex-col h-full bg-white">
      <header className="flex items-center justify-between pb-4 border-b">
        <h1 className="text-xl font-bold text-gray-800">{monthYearDisplay}</h1>
        <div className="flex items-center space-x-2">
            <button onClick={handlePrevWeek} className="p-1 rounded-full hover:bg-gray-200 text-gray-600"><ChevronLeftIcon className="w-6 h-6"/></button>
            <button onClick={() => setCurrentDate(new Date())} className="text-sm px-3 py-1 rounded-md border hover:bg-gray-100 transition-colors">Today</button>
            <button onClick={handleNextWeek} className="p-1 rounded-full hover:bg-gray-200 text-gray-600"><ChevronRightIcon className="w-6 h-6"/></button>
        </div>
      </header>
      
      <div className="grid grid-cols-7 flex-1 min-h-0 border-l">
          {weekDates.map((date, index) => {
              const dateKey = formatDateToISO(date);
              const tasksForDay = tasksByDate[dateKey] || [];
              const isToday = isSameDay(date, today);
              
              return (
                  <div key={index} className="flex flex-col border-r last:border-r-0">
                      <div className="text-center py-2 border-b">
                          <p className="text-sm text-gray-500">{date.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                          <div className={`mx-auto w-8 h-8 flex items-center justify-center rounded-full font-semibold text-lg ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-700'}`}>
                            {date.getDate()}
                          </div>
                      </div>
                      <div className="p-2 flex-1 overflow-y-auto bg-gray-50 space-y-2">
                         {tasksForDay.map(task => (
                             <ScheduleTask 
                                 key={task.id} 
                                 task={task} 
                                 onEdit={() => onEditTask(task)}
                                 onToggleComplete={() => onUpdateTask({...task, completed: !task.completed})}
                             />
                         ))}
                      </div>
                  </div>
              );
          })}
      </div>
    </div>
  );
};

export default ScheduleView;