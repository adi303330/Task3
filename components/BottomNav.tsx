
import React from 'react';
import { View } from '../types';
import { HomeIcon, CalendarIcon, BarChartIcon, SparklesIcon, HeartIcon } from './icons';

interface BottomNavProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
        isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-500'
      }`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ currentView, setCurrentView }) => {
  const navItems: { view: View; label: string; icon: React.ReactNode }[] = [
    { view: 'today', label: 'Today', icon: <HomeIcon className="w-6 h-6" /> },
    { view: 'schedule', label: 'Schedule', icon: <CalendarIcon className="w-6 h-6" /> },
    { view: 'analytics', label: 'Analytics', icon: <BarChartIcon className="w-6 h-6" /> },
    { view: 'assistant', label: 'AI', icon: <SparklesIcon className="w-6 h-6" /> },
    { view: 'motivation', label: 'Motivation', icon: <HeartIcon className="w-6 h-6" /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 shadow-t-md z-40">
      <div className="flex justify-around items-center h-full max-w-lg mx-auto">
        {navItems.map((item) => (
          <NavItem
            key={item.view}
            icon={item.icon}
            label={item.label}
            isActive={currentView === item.view}
            onClick={() => setCurrentView(item.view)}
          />
        ))}
      </div>
    </div>
  );
};

export default BottomNav;