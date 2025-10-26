import React, { useMemo } from 'react';
import { Task, Priority } from '../types';
import { DEFAULT_CATEGORIES, PRIORITY_COLORS, PRIORITY_TEXT_COLORS } from '../constants';

interface AnalyticsDashboardProps {
  tasks: Task[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ tasks }) => {
  const stats = useMemo(() => {
    if (tasks.length === 0) {
      return {
        totalTasks: 0,
        completedTasks: 0,
        completionRate: 0,
        tasksByCategory: {},
        tasksByPriority: {},
        tasksOverTime: {},
      };
    }

    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const tasksByCategory: { [key: string]: number } = {};
    DEFAULT_CATEGORIES.forEach(cat => tasksByCategory[cat.name] = 0);
    tasks.forEach(task => {
        if (tasksByCategory[task.category] !== undefined) {
            tasksByCategory[task.category]++;
        }
    });

    const tasksByPriority: { [key in Priority]: number } = {
        [Priority.Critical]: 0,
        [Priority.High]: 0,
        [Priority.Medium]: 0,
        [Priority.Low]: 0,
    };
    tasks.forEach(task => tasksByPriority[task.priority]++);
    
    // Stats for last 7 days
    const tasksOverTime: { [date: string]: { total: number; completed: number } } = {};
    const today = new Date();
    today.setHours(0,0,0,0);
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        tasksOverTime[dateString] = { total: 0, completed: 0 };
    }

    tasks.forEach(task => {
        if (tasksOverTime[task.date]) {
            tasksOverTime[task.date].total++;
            if (task.completed) {
                tasksOverTime[task.date].completed++;
            }
        }
    });

    return { totalTasks, completedTasks, completionRate, tasksByCategory, tasksByPriority, tasksOverTime };
  }, [tasks]);

  const StatCard: React.FC<{ title: string; value: string | number; children?: React.ReactNode }> = ({ title, value, children }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <p className="mt-1 text-3xl font-semibold text-gray-900">{value}</p>
      {children}
    </div>
  );

  const ProgressBar: React.FC<{ value: number; colorClass?: string }> = ({ value, colorClass = 'bg-indigo-600' }) => (
      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
          <div className={`${colorClass} h-2.5 rounded-full`} style={{ width: `${value}%` }}></div>
      </div>
  );
  
  if (tasks.length === 0) {
      return (
          <div className="p-4 text-center">
              <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
              <p className="mt-2 text-gray-600">No task data available. Complete some tasks to see your stats!</p>
          </div>
      );
  }

  return (
    <div className="p-4 pb-20 space-y-6 bg-gray-50">
      <header>
        <h1 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h1>
        <p className="text-gray-500">An overview of your productivity.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Tasks" value={stats.totalTasks} />
        <StatCard title="Tasks Completed" value={stats.completedTasks} />
        <StatCard title="Completion Rate" value={`${stats.completionRate}%`}>
            <ProgressBar value={stats.completionRate} />
        </StatCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-700">Tasks by Category</h3>
            <div className="mt-4 space-y-3">
                {Object.entries(stats.tasksByCategory).map(([category, count]) => {
                    const catInfo = DEFAULT_CATEGORIES.find(c => c.name === category);
                    // Fix: Explicitly cast `count` to a number to satisfy TypeScript's arithmetic operation requirements.
                    const percentage = stats.totalTasks > 0 ? Math.round((Number(count) / stats.totalTasks) * 100) : 0;
                    return (
                        <div key={category}>
                            <div className="flex justify-between text-sm font-medium">
                                <span className="text-gray-700">{category}</span>
                                <span className="text-gray-500">{count} tasks ({percentage}%)</span>
                            </div>
                            <ProgressBar value={percentage} colorClass={catInfo?.color || 'bg-gray-400'} />
                        </div>
                    );
                })}
            </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-700">Tasks by Priority</h3>
            <div className="mt-4 space-y-3">
                {Object.entries(stats.tasksByPriority).map(([priority, count]) => {
                    // Fix: Explicitly cast `count` to a number to satisfy TypeScript's arithmetic operation requirements.
                    const percentage = stats.totalTasks > 0 ? Math.round((Number(count) / stats.totalTasks) * 100) : 0;
                    return (
                        <div key={priority}>
                            <div className="flex justify-between text-sm font-medium">
                                <span className={`${PRIORITY_TEXT_COLORS[priority as Priority]}`}>{priority}</span>
                                <span className="text-gray-500">{count} tasks ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-4 mt-1">
                                <div className={`${PRIORITY_COLORS[priority as Priority].split(' ')[1]} h-4 rounded-full`} style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="font-semibold text-gray-700">Activity (Last 7 Days)</h3>
        <div className="mt-4 flex justify-between items-end h-40 space-x-2">
            {(() => {
                // Fix: Calculate maxTotal once outside the map for efficiency and add type casting to resolve errors.
                const entries = Object.entries(stats.tasksOverTime) as [string, { total: number; completed: number }][];
                if (entries.length === 0) {
                    return null;
                }
                const maxTotal = Math.max(...entries.map(([, data]) => data.total), 1);

                return entries.map(([date, data]) => {
                    const day = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
                    const totalHeight = data.total > 0 ? (data.total / maxTotal) * 100 : 0;
                    const completedPercentage = data.total > 0 ? (data.completed / data.total) * 100 : 0;
                    return (
                        <div key={date} className="flex-1 flex flex-col items-center justify-end">
                            <div className="w-full h-full flex flex-col justify-end bg-gray-200 rounded-t-md relative">
                               {totalHeight > 0 && <div style={{ height: `${totalHeight}%` }} className="w-full bg-indigo-200 rounded-t-md relative group">
                                    <div style={{ height: `${completedPercentage}%`}} className="w-full bg-indigo-500 rounded-t-md"></div>
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs px-2 py-1 rounded-md">
                                        {data.completed}/{data.total}
                                    </div>
                                </div>}
                            </div>
                            <span className="text-xs text-gray-500 mt-1">{day}</span>
                        </div>
                    );
                });
            })()}
        </div>
      </div>

    </div>
  );
};

export default AnalyticsDashboard;