import React from 'react';
import { ScreenType } from '../types';

interface BottomNavBarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  unreadTasksCount?: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentScreen,
  onNavigate,
  unreadTasksCount = 12,
}) => {
  // Hide bottom nav on focused/transactional screens like login, mark_pending, complete_task, task_details (or show when appropriate)
  const isTransactionalScreen = ['login'].includes(currentScreen);
  if (isTransactionalScreen) return null;

  const getActiveTab = (): 'dashboard' | 'tasks' | 'attendance' | 'profile' => {
    if (currentScreen === 'dashboard') return 'dashboard';
    if (currentScreen === 'tasks' || currentScreen === 'task_details' || currentScreen === 'complete_task' || currentScreen === 'mark_pending') return 'tasks';
    if (currentScreen === 'attendance_checkin' || currentScreen === 'checkout') return 'attendance';
    if (currentScreen === 'profile') return 'profile';
    return 'dashboard';
  };

  const activeTab = getActiveTab();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#eeeeee] rounded-t-2xl shadow-[0_-2px_10px_rgba(0,0,0,0.08)] border-t border-[#e2e2e2]">
      <div className="max-w-md mx-auto flex justify-around items-center px-4 py-2">
        {/* Dashboard Tab */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-full transition-all duration-150 cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-[#cfe6f2] text-[#000666] font-semibold scale-100 shadow-xs'
              : 'text-[#354a53] hover:bg-[#e2e2e2] opacity-75'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[24px] ${
              activeTab === 'dashboard' ? 'icon-fill' : ''
            }`}
          >
            dashboard
          </span>
          <span className="text-[12px] mt-0.5 tracking-tight">Dashboard</span>
        </button>

        {/* Tasks Tab */}
        <button
          onClick={() => onNavigate('tasks')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-full transition-all duration-150 relative cursor-pointer ${
            activeTab === 'tasks'
              ? 'bg-[#cfe6f2] text-[#000666] font-semibold scale-100 shadow-xs'
              : 'text-[#354a53] hover:bg-[#e2e2e2] opacity-75'
          }`}
        >
          <div className="relative">
            <span
              className={`material-symbols-outlined text-[24px] ${
                activeTab === 'tasks' ? 'icon-fill' : ''
              }`}
            >
              assignment
            </span>
            {unreadTasksCount > 0 && activeTab !== 'tasks' && (
              <span className="absolute -top-1 -right-2 bg-[#000666] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unreadTasksCount > 9 ? '9+' : unreadTasksCount}
              </span>
            )}
          </div>
          <span className="text-[12px] mt-0.5 tracking-tight">Tasks</span>
        </button>

        {/* Attendance Tab */}
        <button
          onClick={() => onNavigate('attendance_checkin')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-full transition-all duration-150 cursor-pointer ${
            activeTab === 'attendance'
              ? 'bg-[#cfe6f2] text-[#000666] font-semibold scale-100 shadow-xs'
              : 'text-[#354a53] hover:bg-[#e2e2e2] opacity-75'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[24px] ${
              activeTab === 'attendance' ? 'icon-fill' : ''
            }`}
          >
            assignment_ind
          </span>
          <span className="text-[12px] mt-0.5 tracking-tight">Attendance</span>
        </button>

        {/* Profile Tab */}
        <button
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-full transition-all duration-150 cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#cfe6f2] text-[#000666] font-semibold scale-100 shadow-xs'
              : 'text-[#354a53] hover:bg-[#e2e2e2] opacity-75'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[24px] ${
              activeTab === 'profile' ? 'icon-fill' : ''
            }`}
          >
            person
          </span>
          <span className="text-[12px] mt-0.5 tracking-tight">Profile</span>
        </button>
      </div>
    </nav>
  );
};
