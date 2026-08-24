import React from 'react';
import { ScreenType } from '../types';

interface HeaderProps {
  currentScreen: ScreenType;
  title?: string;
  onBack?: () => void;
  showBack?: boolean;
  showLocation?: boolean;
  onLocationClick?: () => void;
  showStatusBar?: boolean;
  gpsActive?: boolean;
  lastSync?: string;
  pendingQueueCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  title = 'Field Agent',
  onBack,
  showBack = true,
  showLocation = true,
  onLocationClick,
  showStatusBar = false,
  gpsActive = true,
  lastSync = 'Just now',
  pendingQueueCount = 0,
}) => {
  if (currentScreen === 'login') return null;

  return (
    <header className="w-full top-0 sticky bg-[#f9f9f9] shadow-xs z-40 transition-colors duration-200">
      <div className="flex items-center justify-between px-4 h-14 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          {showBack ? (
            <button
              onClick={onBack}
              aria-label="Go back"
              className="flex items-center justify-center w-10 h-10 rounded-full text-[#000666] hover:bg-[#e2e2e2] active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
          ) : (
            <div className="w-10 h-10 flex items-center justify-center text-[#000666]">
              <span className="material-symbols-outlined icon-fill text-[24px]">security</span>
            </div>
          )}
        </div>

        <div className="text-center">
          <h1 className="text-[20px] font-bold text-[#000666] tracking-tight">
            {title}
          </h1>
        </div>

        <div className="flex items-center justify-end">
          {showLocation ? (
            <button
              onClick={onLocationClick}
              aria-label="Location"
              className="flex items-center justify-center w-10 h-10 rounded-full text-[#000666] hover:bg-[#e2e2e2] active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[24px]">location_on</span>
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>
      </div>

      {showStatusBar && (
        <div className="bg-[#f3f3f3] border-t border-b border-[#e2e2e2] px-4 py-1.5 flex justify-between items-center text-[12px] text-[#454652] max-w-7xl mx-auto">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px] text-[#005312] icon-fill">
              my_location
            </span>
            <span>GPS Status: <strong className="text-[#005312]">{gpsActive ? 'Active' : 'Offline'}</strong></span>
            {pendingQueueCount > 0 && (
              <span className="ml-2 px-1.5 py-0.5 bg-[#d9383a] text-white font-bold rounded-sm text-[10px]">
                {pendingQueueCount} Pending
              </span>
            )}
          </span>
          <span className="text-[12px] text-[#767683]">Last sync: {lastSync}</span>
        </div>
      )}
    </header>
  );
};
