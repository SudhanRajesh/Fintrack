import React from 'react';
import { TabType } from '../types';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  onOpenSettings,
  onOpenSupport
}) => {
  const isReportsActive = currentTab === 'reports' || currentTab === 'detailed-report';

  return (
    <nav className="docked fixed h-screen w-[280px] left-0 top-0 bg-[#131b2e] text-[#d8e2ff] shadow-xl flex flex-col z-50 select-none overflow-y-auto">
      {/* Brand Header */}
      <div className="p-6 border-b border-[#3f465c]/30 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#2170e4] flex items-center justify-center text-white shrink-0 overflow-hidden ring-2 ring-[#2170e4]/40">
          <img
            alt="Admin User Avatar"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCogJQW2Lyt1cd9QxtOxnsJ9RNM1ojBxcGlslmQX1kLdbbeDLLqzS1ZBmGLGKcgoEUGX_nOe6cXm7xNLKmrO4eZ8VQ4BF06qgpY3_NnNsHz4oClTYwEkKBPzjkQds4IYVFoFsT15AerATr1h74ngndBqDrNSOl8MEEmT4Wu4dUbsYPfubRKnDJd8KCEUYTv1Hiuvs-xfVqbGUap40kdgrkUA3hEwgB3hCMhvgpzf5B2UFNo8giSsdS9tw"
          />
        </div>
        <div>
          <h1 className="text-[19px] font-bold text-white tracking-tight flex items-center gap-1.5">
            FinTrack Admin
          </h1>
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#7c839b]">
            Global Recovery Systems
          </p>
        </div>
      </div>

      {/* Main Navigation Links */}
      <div className="flex-1 py-4 px-2 space-y-1">
        <p className="text-[10px] font-bold tracking-widest text-[#7c839b] px-4 py-2 uppercase">
          MAIN MENU
        </p>

        {/* Dashboard / Overview */}
        <button
          id="nav-dashboard-tab"
          onClick={() => onSelectTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'dashboard'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'dashboard' ? 'fill' : ''}`}>
            dashboard
          </span>
          <span className="text-[14px]">Dashboard</span>
        </button>

        {/* Live Dashboard (Screen 2: Live Fleet Operations) */}
        <button
          id="nav-live-dashboard-tab"
          onClick={() => onSelectTab('live-dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'live-dashboard'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'live-dashboard' ? 'fill' : ''}`}>
            sensors
          </span>
          <span className="text-[14px]">Live Dashboard</span>
          <span className="ml-auto w-2 h-2 rounded-full bg-[#4edea3] pulse-dot"></span>
        </button>

        {/* Tracker Detail */}
        <button
          id="nav-live-tracking-tab"
          onClick={() => onSelectTab('live-tracking')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'live-tracking'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'live-tracking' ? 'fill' : ''}`}>
            map
          </span>
          <span className="text-[14px]">Tracker Detail</span>
        </button>

        {/* Users (Screen 5: User Management) */}
        <button
          id="nav-users-tab"
          onClick={() => onSelectTab('users')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'users'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'users' ? 'fill' : ''}`}>
            group
          </span>
          <span className="text-[14px]">Users</span>
        </button>

        <button
          id="nav-campaigns-tab"
          onClick={() => onSelectTab('campaigns')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'campaigns'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'campaigns' ? 'fill' : ''}`}>
            campaign
          </span>
          <span className="text-[14px]">Campaigns</span>
        </button>

        {/* Tasks (Screen 4: Task Management) */}
        <button
          id="nav-tasks-tab"
          onClick={() => onSelectTab('tasks')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            currentTab === 'tasks'
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${currentTab === 'tasks' ? 'fill' : ''}`}>
            assignment
          </span>
          <span className="text-[14px]">Tasks</span>
        </button>

        {/* Reports (Screen 6: Hub & Screen 7: Detailed Report) */}
        <button
          id="nav-reports-tab"
          onClick={() => onSelectTab('reports')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
            isReportsActive
              ? 'bg-[#2170e4] text-white border-l-4 border-[#d8e2ff] font-semibold shadow-md translate-x-1'
              : 'text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 active:scale-95'
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${isReportsActive ? 'fill' : ''}`}>
            assessment
          </span>
          <span className="text-[14px]">Reports</span>
        </button>
      </div>

      {/* Footer Navigation */}
      <div className="p-4 border-t border-[#3f465c]/30 space-y-1">
        <button
          id="nav-settings-btn"
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 transition-all text-[14px] text-left"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span>Settings</span>
        </button>
        <button
          id="nav-support-btn"
          onClick={onOpenSupport}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-[#7c839b] hover:text-white hover:bg-[#3f465c]/30 transition-all text-[14px] text-left"
        >
          <span className="material-symbols-outlined text-[20px]">help</span>
          <span>Support</span>
        </button>
      </div>
    </nav>
  );
};
