import React, { useState } from 'react';
import { AgentProfile, ScreenType } from '../types';

interface ProfileScreenProps {
  profile: AgentProfile;
  onNavigate: (screen: ScreenType) => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  onNavigate,
  onLogout,
}) => {
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const handleManualSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    }, 1200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-28">
      <main className="flex-1 px-4 py-4 max-w-md md:max-w-xl mx-auto w-full space-y-4">
        {/* Agent Profile Card */}
        <section className="bg-white rounded-2xl p-5 shadow-xs border border-[#c6c5d4] flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#1a237e] text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
            {profile.name.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-bold text-[#000666] truncate">
                {profile.name}
              </h2>
              <span className="text-[11px] bg-[#e0e0ff] text-[#000767] px-2 py-0.5 rounded-md font-semibold">
                Active
              </span>
            </div>
            <p className="text-[13px] text-[#454652] font-mono">
              ID: {profile.employeeId}
            </p>
            <p className="text-[12px] text-[#767683] truncate mt-0.5">
              {profile.role} • {profile.branch}
            </p>
          </div>
        </section>

        {/* Daily Stats Overview */}
        <section className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4]">
          <h3 className="text-[14px] font-bold text-[#1a1c1c] mb-3">
            Today's Operating Overview
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 bg-[#f3f3f3] rounded-xl">
              <div className="text-[20px] font-bold text-[#000666]">
                {profile.totalTasksToday}
              </div>
              <div className="text-[11px] text-[#454652]">Assigned</div>
            </div>
            <div className="p-3 bg-[#f3f3f3] rounded-xl">
              <div className="text-[20px] font-bold text-[#005312]">
                {profile.completedTasksToday}
              </div>
              <div className="text-[11px] text-[#454652]">Completed</div>
            </div>
            <div className="p-3 bg-[#f3f3f3] rounded-xl">
              <div className="text-[20px] font-bold text-[#354a53]">
                {profile.distanceCoveredKm} km
              </div>
              <div className="text-[11px] text-[#454652]">Traveled</div>
            </div>
          </div>
        </section>

        {/* Diagnostics & Offline Status */}
        <section className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] space-y-3">
          <h3 className="text-[14px] font-bold text-[#1a1c1c]">
            Device & Network Status
          </h3>

          <div className="flex items-center justify-between py-2 border-b border-[#eeeeee] text-[13px]">
            <span className="flex items-center gap-2 text-[#454652]">
              <span className="material-symbols-outlined text-[18px] text-[#005312] icon-fill">
                gps_fixed
              </span>
              GPS Receiver Accuracy
            </span>
            <span className="font-semibold text-[#005312]">±3.2 meters (High)</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-[#eeeeee] text-[13px]">
            <span className="flex items-center gap-2 text-[#454652]">
              <span className="material-symbols-outlined text-[18px] text-[#000666]">
                cell_tower
              </span>
              Headquarters Connection
            </span>
            <span className="font-semibold text-[#000666]">Online (5G Encrypted)</span>
          </div>

          <div className="flex items-center justify-between py-2 text-[13px]">
            <span className="flex items-center gap-2 text-[#454652]">
              <span className="material-symbols-outlined text-[18px] text-[#454652]">
                sync
              </span>
              Pending Offline Queue
            </span>
            <span className="font-semibold text-[#1a1c1c]">0 records pending</span>
          </div>

          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="w-full mt-2 h-11 bg-[#cfe6f2] hover:bg-[#b4cad6] text-[#000666] rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
          >
            <span className={`material-symbols-outlined text-[18px] ${syncing ? 'animate-spin' : ''}`}>
              sync
            </span>
            {syncing ? 'Syncing with Headquarters...' : syncSuccess ? 'Sync Complete!' : 'Force Sync Data'}
          </button>
        </section>

        {/* Quick Navigations */}
        <section className="bg-white rounded-2xl shadow-xs border border-[#c6c5d4] overflow-hidden divide-y divide-[#eeeeee]">
          <button
            onClick={() => onNavigate('checkout')}
            className="w-full p-4 flex items-center justify-between hover:bg-[#f3f3f3] transition-colors cursor-pointer text-left"
          >
            <span className="flex items-center gap-3 text-[14px] font-semibold text-[#1a1c1c]">
              <span className="material-symbols-outlined text-[#000666]">
                assignment_turned_in
              </span>
              Checkout & End of Day Summary
            </span>
            <span className="material-symbols-outlined text-[#767683]">
              chevron_right
            </span>
          </button>

          <button
            onClick={() => onNavigate('attendance_checkin')}
            className="w-full p-4 flex items-center justify-between hover:bg-[#f3f3f3] transition-colors cursor-pointer text-left"
          >
            <span className="flex items-center gap-3 text-[14px] font-semibold text-[#1a1c1c]">
              <span className="material-symbols-outlined text-[#000666]">
                verified_user
              </span>
              Check-In Verification Details
            </span>
            <span className="material-symbols-outlined text-[#767683]">
              chevron_right
            </span>
          </button>
        </section>

        {/* Logout Button */}
        <div className="pt-2">
          <button
            onClick={onLogout}
            className="w-full h-12 border-2 border-[#ba1a1a] text-[#ba1a1a] rounded-full text-[14px] font-bold flex items-center justify-center gap-2 hover:bg-[#ffdad6]/40 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Sign Out of Agent Portal
          </button>
        </div>
      </main>
    </div>
  );
};
