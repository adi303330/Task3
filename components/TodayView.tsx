import React from 'react';
import { Task, BeforeInstallPromptEvent } from '../types';
import TaskCard from './TaskCard';
import { PlusIcon, CheckCircleIcon, DownloadIcon } from './icons';
import { getAiDailySummary } from '../services/geminiService';

interface TodayViewProps {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: number) => void;
  onEditTask: (task: Task) => void;
  onAddTask: () => void;
  currentDate: Date;
  installPrompt: BeforeInstallPromptEvent | null;
  onInstall: () => void;
}

const TodayView: React.FC<TodayViewProps> = ({ tasks, onUpdateTask, onDeleteTask, onEditTask, onAddTask, currentDate, installPrompt, onInstall }) => {
  const [aiSummary, setAiSummary] = React.useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = React.useState(true);

  // FIX: Removed useMemo to prevent stale data on deletion.
  // The lists are now derived directly from props on every render, ensuring the UI always reflects the latest state.
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  
  React.useEffect(() => {
    const fetchSummary = async () => {
      if (tasks.length > 0) {
        setLoadingSummary(true);
        const summary = await getAiDailySummary(tasks);
        setAiSummary(summary);
        setLoadingSummary(false);
      } else {
        setAiSummary("Add some tasks to get your AI daily briefing!");
        setLoadingSummary(false);
      }
    };
    fetchSummary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks]);


  const dateString = currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="p-4 pb-20 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <p className="text-gray-500">{dateString}</p>
          <h1 className="text-3xl font-bold text-gray-800">Today's Plan</h1>
        </div>
        {installPrompt && (
          <button
            onClick={onInstall}
            className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
            aria-label="Install App"
          >
            <DownloadIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Install</span>
          </button>
        )}
      </header>
      
      {/* AI Summary Card */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-4 rounded-xl shadow-lg">
        <h3 className="font-bold text-lg">AI Daily Briefing</h3>
        {loadingSummary ? (
            <div className="h-10 bg-white/20 rounded-md animate-pulse mt-2"></div>
        ) : (
            <p className="text-sm mt-1 opacity-90">{aiSummary}</p>
        )}
      </div>

      {/* Progress Card */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-gray-700">Today's Progress</h3>
          <span className="font-bold text-indigo-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
          <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${completionRate}%` }}></div>
        </div>
        <p className="text-sm text-gray-500 mt-1">{completedTasks.length} of {tasks.length} tasks completed.</p>
      </div>

      {/* Task List */}
      <div>
        {tasks.length > 0 ? (
          <div className="space-y-4">
            {pendingTasks.length > 0 && <h2 className="text-xl font-semibold text-gray-700 mt-6">To-Do</h2>}
            {pendingTasks.map(task => (
              <TaskCard key={task.id} task={task} onUpdate={onUpdateTask} onDelete={onDeleteTask} onEdit={onEditTask} />
            ))}
            {completedTasks.length > 0 && <h2 className="text-xl font-semibold text-gray-700 mt-6">Completed</h2>}
            {completedTasks.map(task => (
              <TaskCard key={task.id} task={task} onUpdate={onUpdateTask} onDelete={onDeleteTask} onEdit={onEditTask} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-gray-100 rounded-lg">
            <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">All Clear!</h3>
            <p className="mt-1 text-sm text-gray-500">No tasks scheduled for today. Enjoy your day!</p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onAddTask}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                Add Your First Task
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TodayView;