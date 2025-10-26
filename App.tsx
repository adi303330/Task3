import React, { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './services/db';
import { Task, View, BeforeInstallPromptEvent } from './types';
import TodayView from './components/TodayView';
import ScheduleView from './components/ScheduleView';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AiAssistant from './components/AiAssistant';
import MotivationView from './components/MotivationView';
import BottomNav from './components/BottomNav';
import TaskModal from './components/TaskModal';
import { PlusIcon } from './components/icons';
import { scheduleNotification, cancelNotification } from './services/notificationService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('today');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Effect to handle PWA installation prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Effect to update the current date if the day changes (e.g., after midnight)
  useEffect(() => {
    const intervalId = setInterval(() => {
      const newDate = new Date();
      if (newDate.getDate() !== currentDate.getDate()) {
        setCurrentDate(newDate);
      }
    }, 60000); // Check every minute

    return () => clearInterval(intervalId);
  }, [currentDate]);
  
  const todayISO = currentDate.toISOString().split('T')[0];

  const todaysTasks = useLiveQuery(() => 
    db.tasks.where('date').equals(todayISO).toArray(), 
    [todayISO]
  ) || [];
  
  const allTasks = useLiveQuery(() => db.tasks.toArray(), []) || [];
  
  // DERIVED STATE: Replaced useState and useEffect with useMemo for a clearer data flow.
  // This ensures that the task list passed to views is always in sync with the live queries, fixing deletion bugs.
  const tasksForView = useMemo(() => {
    switch(currentView) {
      case 'today':
        return todaysTasks;
      case 'schedule':
      case 'analytics':
        return allTasks;
      case 'assistant':
      case 'motivation':
        return [];
      default:
        return [];
    }
  }, [currentView, todaysTasks, allTasks]);


  // Effect to schedule notifications for all relevant tasks on load and when tasks change.
  useEffect(() => {
    if (allTasks) {
      allTasks.forEach(task => scheduleNotification(task));
    }
  }, [allTasks]);

  const handleOpenModal = (task?: Task) => {
    setTaskToEdit(task || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(false);
  };

  const handleSaveTask = async (taskData: Task) => {
    let savedTask = { ...taskData };
    if (taskToEdit && taskToEdit.id) {
      await db.tasks.update(taskToEdit.id, taskData);
      savedTask.id = taskToEdit.id;
    } else {
      const newId = await db.tasks.add(taskData);
      savedTask.id = newId as number;
    }
    scheduleNotification(savedTask);
    handleCloseModal();
  };
  
  const handleUpdateTask = async (task: Task) => {
      if (task.id) {
        await db.tasks.update(task.id, task);
        scheduleNotification(task);
      }
  };

  const handleDeleteTask = async (id: number) => {
    cancelNotification(id);
    await db.tasks.delete(id);
  };

  const handleInstall = () => {
    if (!installPrompt) {
      return;
    }
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      setInstallPrompt(null);
    });
  };

  const renderView = () => {
    switch (currentView) {
      case 'today':
        return (
          <TodayView
            currentDate={currentDate}
            tasks={tasksForView}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onEditTask={handleOpenModal}
            onAddTask={() => handleOpenModal()}
            installPrompt={installPrompt}
            onInstall={handleInstall}
          />
        );
      case 'schedule':
        return <ScheduleView tasks={tasksForView} onUpdateTask={handleUpdateTask} onEditTask={handleOpenModal} />;
      case 'analytics':
        return <AnalyticsDashboard tasks={tasksForView} />;
      case 'assistant':
        // useLiveQuery will update automatically when the assistant adds a task.
        return <AiAssistant onTaskAction={() => {}} currentDate={currentDate} />;
      case 'motivation':
        return <MotivationView />;
      default:
        return <TodayView tasks={todaysTasks} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} onEditTask={handleOpenModal} onAddTask={() => handleOpenModal()} currentDate={currentDate} installPrompt={installPrompt} onInstall={handleInstall} />;
    }
  };

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <main className="max-w-4xl mx-auto">
        {renderView()}
      </main>
      
      {currentView !== 'assistant' && currentView !== 'motivation' && (
        <button
            onClick={() => handleOpenModal()}
            className="fixed bottom-20 right-5 z-40 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-transform transform hover:scale-110"
            aria-label="Add new task"
        >
            <PlusIcon className="w-8 h-8" />
        </button>
      )}

      <BottomNav currentView={currentView} setCurrentView={setCurrentView} />

      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />
    </div>
  );
};

export default App;