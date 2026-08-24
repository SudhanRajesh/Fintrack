import React, { useState } from 'react';
import { ScreenType } from '../types';

interface ScreenSwitcherProps {
  currentScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
}

export const ScreenSwitcher: React.FC<ScreenSwitcherProps> = ({
  currentScreen,
  onSelectScreen,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const screens: { id: ScreenType; label: string; icon: string }[] = [
    { id: 'login', label: '1. Login Portal', icon: 'lock' },
    { id: 'dashboard', label: '2. Dashboard', icon: 'dashboard' },
    { id: 'attendance_checkin', label: '3. Attendance Check-In', icon: 'how_to_reg' },
    { id: 'tasks', label: "4. Today's Tasks", icon: 'assignment' },
    { id: 'task_details', label: '5. Task Details', icon: 'person_pin' },
    { id: 'complete_task', label: '6. Complete Task', icon: 'task_alt' },
    { id: 'mark_pending', label: '7. Mark Pending', icon: 'pause_circle' },
    { id: 'checkout', label: '8. Checkout Summary', icon: 'logout' },
  ];

  return (
    <div className="fixed top-2 right-2 z-50">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#000666] text-white text-[12px] font-semibold rounded-full shadow-lg hover:bg-[#1a237e] transition-all cursor-pointer border border-white/20"
        >
          <span className="material-symbols-outlined text-[16px]">
            {isOpen ? 'expand_less' : 'layers'}
          </span>
          <span className="hidden sm:inline">Screens</span> ({screens.findIndex((s) => s.id === currentScreen) + 1}/8)
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-[#c6c5d4] p-2 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3 py-2 border-b border-[#eeeeee] flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#000666] uppercase tracking-wider">
                Switch Screen View
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[#767683] hover:text-black"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
            <div className="py-1 max-h-[70vh] overflow-y-auto">
              {screens.map((screen) => (
                <button
                  key={screen.id}
                  onClick={() => {
                    onSelectScreen(screen.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-left transition-colors cursor-pointer ${
                    currentScreen === screen.id
                      ? 'bg-[#e0e0ff] text-[#000767] font-bold'
                      : 'text-[#1a1c1c] hover:bg-[#f3f3f3]'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      currentScreen === screen.id ? 'icon-fill text-[#000666]' : 'text-[#767683]'
                    }`}
                  >
                    {screen.icon}
                  </span>
                  <span>{screen.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
