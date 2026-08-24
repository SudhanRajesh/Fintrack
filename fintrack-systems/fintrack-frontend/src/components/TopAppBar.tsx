import React, { useState } from 'react';
import { TabType } from '../types';

interface TopAppBarProps {
  currentTab: TabType;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectTab: (tab: TabType) => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentTab,
  searchQuery,
  onSearchChange,
  onSelectTab
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifications = [
    { id: 'n1', title: 'Overspeed Alert', desc: 'S. Patel reached 82 km/h on I-90 West', time: '5m ago', unread: true },
    { id: 'n2', title: 'Task Completed', desc: 'Agent 42 finished TRK-9921 in North Region', time: '12m ago', unread: true },
    { id: 'n3', title: 'GPS Ping Restored', desc: 'L. Chen telemetry re-established', time: '40m ago', unread: false },
    { id: 'n4', title: 'Shift 2 Started', desc: '342 active field agents clocked in', time: '2h ago', unread: false }
  ];

  const recentHistory = [
    { id: 'h1', action: 'Reassigned TRK-8819 to M. Rivera', user: 'Admin (You)', time: '10:42 AM' },
    { id: 'h2', action: 'Exported Monthly Fleet Operational Report', user: 'Admin (You)', time: '09:15 AM' },
    { id: 'h3', action: 'Added new field agent John Doe', user: 'Admin (You)', time: 'Yesterday, 4:20 PM' },
    { id: 'h4', action: 'Updated Geofence Zone: Chicago Central', user: 'Operations', time: 'Yesterday, 1:10 PM' }
  ];

  const getSearchPlaceholder = () => {
    switch (currentTab) {
      case 'tasks':
        return 'Search tasks, customers, IDs...';
      case 'users':
        return 'Search users, roles, employee IDs...';
      case 'reports':
      case 'detailed-report':
        return 'Search reports, vehicles, logs...';
      case 'live-dashboard':
      case 'live-tracking':
        return currentTab === 'live-tracking' ? 'Search tracker details...' : 'Search agents, tasks, or locations...';
      default:
        return 'Search accounts, tasks, users...';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#e0e3e5] flex justify-between items-center px-6 h-16 text-[#191c1e] shadow-xs">
      {/* Left Area: Product Title (mobile) & Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <span className="text-[17px] font-bold text-[#191c1e] md:hidden">
          FinTrack Systems
        </span>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-md hidden sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d] text-[19px]">
            search
          </span>
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={getSearchPlaceholder()}
            className="w-full pl-10 pr-4 py-2 bg-[#f2f4f6] border border-[#c6c6cd]/60 rounded-lg focus:ring-2 focus:ring-[#2170e4] focus:border-[#2170e4] focus:bg-white outline-none text-[13.5px] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700 bg-gray-200 rounded-full w-4 h-4 flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Center Brand Title */}
      <div className="hidden md:flex text-[19px] font-extrabold text-[#191c1e] tracking-tight absolute left-1/2 -translate-x-1/2 pointer-events-none">
        FinTrack Systems
      </div>

      {/* Right Area: Notifications, History, Profile */}
      <div className="flex items-center gap-2 relative">
        {/* Notifications Button */}
        <div className="relative">
          <button
            id="top-notifications-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowHistory(false);
              setShowProfile(false);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#45464d] hover:bg-[#f2f4f6] hover:text-[#191c1e] transition-all cursor-pointer relative"
          >
            <span className="material-symbols-outlined text-[21px]">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#ba1a1a] ring-2 ring-white"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-[#c6c6cd]/70 z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                <h4 className="text-[14px] font-bold text-gray-900">System Notifications</h4>
                <span className="text-[11px] font-semibold text-[#0058be] bg-[#d8e2ff] px-2 py-0.5 rounded-full">
                  2 New
                </span>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      n.unread ? 'bg-[#f2f4f6] border-[#2170e4]/30' : 'bg-white border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-gray-900">{n.title}</span>
                      <span className="text-[10px] text-gray-400 font-data-mono">{n.time}</span>
                    </div>
                    <p className="text-[12px] text-gray-600 mt-1 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-2 border-t border-gray-100 text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    onSelectTab('live-dashboard');
                  }}
                  className="text-[12px] font-semibold text-[#0058be] hover:underline"
                >
                  View Live Operations Feed →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* History Button */}
        <div className="relative">
          <button
            id="top-history-btn"
            onClick={() => {
              setShowHistory(!showHistory);
              setShowNotifications(false);
              setShowProfile(false);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#45464d] hover:bg-[#f2f4f6] hover:text-[#191c1e] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[21px]">history</span>
          </button>

          {/* History Dropdown */}
          {showHistory && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-[#c6c6cd]/70 z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                <h4 className="text-[14px] font-bold text-gray-900">Audit History &amp; Actions</h4>
                <span className="text-[11px] text-gray-400 font-data-mono">Today</span>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {recentHistory.map((h) => (
                  <div key={h.id} className="p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <p className="text-[12.5px] font-medium text-gray-800 leading-snug">{h.action}</p>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-gray-500 font-data-mono">
                      <span>{h.user}</span>
                      <span>{h.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-[#c6c6cd]/50 mx-1"></div>

        {/* User Profile Button */}
        <div className="relative">
          <button
            id="top-profile-btn"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowHistory(false);
            }}
            className="flex items-center gap-2 p-1 pl-2 text-[#45464d] hover:bg-[#f2f4f6] rounded-full transition-all cursor-pointer"
          >
            <img
              alt="Admin Profile"
              className="w-8 h-8 rounded-full object-cover border border-[#c6c6cd]"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuACMTsYQMemDiv3KRsdtbwPcZroOmLTISpldttghBrURUR294QwcQg_rKYGJr9QhmNeMCD4siJdMaZPJ8BPnOUiThr1l-j3NEEhfhJTn2k31551DnjZn4fw5irOK_AHBsnLNRzNAFinZ1182vkhhGqlVhusayweZDAPOIEzcoBzNOdUQ6ngEM50TJKSVP0oNmAZyvLgsZJ5KG6cBkwFZlAV71FcLNJRjh0FfMyLnW05CFpVc6-ZPFH39w"
            />
            <span className="material-symbols-outlined text-gray-500 text-[18px] mr-1">
              arrow_drop_down
            </span>
          </button>

          {/* Profile Popover */}
          {showProfile && (
            <div className="absolute right-0 top-12 w-64 bg-white rounded-xl shadow-2xl border border-[#c6c6cd]/70 z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <img
                  alt="Admin User"
                  className="w-10 h-10 rounded-full object-cover border border-gray-300"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuACMTsYQMemDiv3KRsdtbwPcZroOmLTISpldttghBrURUR294QwcQg_rKYGJr9QhmNeMCD4siJdMaZPJ8BPnOUiThr1l-j3NEEhfhJTn2k31551DnjZn4fw5irOK_AHBsnLNRzNAFinZ1182vkhhGqlVhusayweZDAPOIEzcoBzNOdUQ6ngEM50TJKSVP0oNmAZyvLgsZJ5KG6cBkwFZlAV71FcLNJRjh0FfMyLnW05CFpVc6-ZPFH39w"
                />
                <div>
                  <h4 className="text-[13.5px] font-bold text-gray-900">David Vance</h4>
                  <p className="text-[11px] text-gray-500">Super Administrator</p>
                  <p className="text-[10px] text-[#0058be] font-data-mono">d.vance@fintrack.systems</p>
                </div>
              </div>
              <div className="py-2 space-y-1 text-[13px]">
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onSelectTab('users');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-gray-100 text-gray-700 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                  User Management
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onSelectTab('reports');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-gray-100 text-gray-700 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">summarize</span>
                  Executive Reports
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
