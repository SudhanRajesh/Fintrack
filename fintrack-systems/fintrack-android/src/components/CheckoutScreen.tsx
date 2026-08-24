import React, { useEffect, useState } from 'react';
import { ASSETS } from '../data/mockData';
import { AttendanceRecord, ScreenType } from '../types';

interface CheckoutScreenProps {
  attendance: AttendanceRecord;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  distanceKm: number;
  onNavigate: (screen: ScreenType) => void;
  onConfirmCheckout: () => void;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({
  attendance,
  totalTasks = 24,
  completedTasks = 22,
  pendingTasks = 2,
  distanceKm = 14.2,
  onNavigate,
  onConfirmCheckout,
}) => {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isCheckedOut, setIsCheckedOut] = useState(false);

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setIsCheckedOut(true);
      onConfirmCheckout();
    }, 1200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-24">
      <main className="flex-1 px-4 py-4 max-w-md md:max-w-3xl mx-auto w-full">
        {/* Header Section */}
        <div className="mb-5">
          <h2 className="text-[28px] font-bold text-[#1a1c1c] mb-1">
            Checkout Summary
          </h2>
          <p className="text-[14px] text-[#454652]">
            Review your daily progress before signing out.
          </p>
        </div>

        {/* Summary Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {/* Total Tasks */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col items-start justify-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#1a237e] text-white mb-2">
              <span className="material-symbols-outlined text-[22px]">
                assignment
              </span>
            </div>
            <p className="text-[13px] text-[#454652]">Total Tasks</p>
            <p className="text-[26px] font-bold text-[#1a1c1c] leading-tight mt-0.5">
              {totalTasks}
            </p>
          </div>

          {/* Completed Tasks */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col items-start justify-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#003909] text-[#a3f69c] mb-2">
              <span className="material-symbols-outlined text-[22px] icon-fill">
                check_circle
              </span>
            </div>
            <p className="text-[13px] text-[#454652]">Completed</p>
            <p className="text-[26px] font-bold text-[#1a1c1c] leading-tight mt-0.5">
              {completedTasks}
            </p>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col items-start justify-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#ffdad6] text-[#93000a] mb-2">
              <span className="material-symbols-outlined text-[22px]">
                pending
              </span>
            </div>
            <p className="text-[13px] text-[#454652]">Pending</p>
            <p className="text-[26px] font-bold text-[#1a1c1c] leading-tight mt-0.5">
              {pendingTasks}
            </p>
          </div>

          {/* Distance Covered */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col items-start justify-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#cfe6f2] text-[#000666] mb-2">
              <span className="material-symbols-outlined text-[22px]">
                directions_walk
              </span>
            </div>
            <p className="text-[13px] text-[#454652]">Distance</p>
            <p className="text-[26px] font-bold text-[#1a1c1c] leading-tight mt-0.5">
              {distanceKm}{' '}
              <span className="text-[15px] font-normal text-[#454652]">km</span>
            </p>
          </div>
        </div>

        {/* Time & Location Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-5">
          {/* Time Info Card */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col">
            <h3 className="text-[16px] font-bold text-[#1a1c1c] mb-3 flex items-center">
              <span className="material-symbols-outlined mr-2 text-[#000666] text-[20px]">
                schedule
              </span>{' '}
              Time Log
            </h3>
            <div className="flex justify-between items-center py-2.5 border-b border-[#eeeeee] text-[14px]">
              <span className="text-[#454652]">Check-in Time</span>
              <span className="text-[#1a1c1c] font-medium">
                {attendance.checkInTime || '08:15 AM'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#eeeeee] text-[14px]">
              <span className="text-[#454652]">Current Time</span>
              <span className="text-[#1a1c1c] font-medium">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
            <div className="flex justify-between items-center pt-3 mt-auto text-[14px]">
              <span className="text-[#454652]">Working Duration</span>
              <span className="text-[#000666] font-bold text-[16px]">
                {attendance.workingDuration || '9h 30m'}
              </span>
            </div>
          </div>

          {/* Location Info Card */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#c6c5d4] flex flex-col">
            <h3 className="text-[16px] font-bold text-[#1a1c1c] mb-3 flex items-center">
              <span className="material-symbols-outlined mr-2 text-[#000666] text-[20px]">
                my_location
              </span>{' '}
              Current Location
            </h3>
            <div className="w-full h-32 bg-[#e2e2e2] rounded-xl mb-3 overflow-hidden relative border border-[#c6c5d4]">
              <img
                src={ASSETS.mapCheckout}
                alt="Map View"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-2 left-2 flex items-center bg-white/90 px-2 py-0.5 rounded-md text-[11px] font-semibold text-[#1a1c1c] shadow-xs">
                <span className="material-symbols-outlined text-[14px] mr-1 text-[#005312] icon-fill">
                  gps_fixed
                </span>{' '}
                GPS Active
              </div>
            </div>
            <p className="text-[13px] text-[#454652] leading-snug">
              124 Main Street, Downtown District
              <br />
              Sector 4, Verification Zone
            </p>
          </div>
        </div>

        {/* Action Area */}
        <div className="mt-4 flex flex-col items-center">
          {!isCheckedOut ? (
            <>
              <button
                type="button"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                className="w-full md:w-auto min-w-[280px] h-[56px] bg-[#000666] text-white text-[15px] font-bold rounded-full flex items-center justify-center shadow-md hover:bg-[#1a237e] transition-all active:scale-95 px-8 cursor-pointer disabled:opacity-75"
              >
                {isCheckingOut ? (
                  <>
                    <span className="material-symbols-outlined mr-2 animate-spin text-[20px]">
                      sync
                    </span>
                    Syncing Records & Checking Out...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined mr-2 text-[20px]">
                      logout
                    </span>
                    Check Out Now
                  </>
                )}
              </button>
              <p className="text-[13px] text-[#454652] mt-2.5 text-center">
                Make sure you have synced all offline data before checking out.
              </p>
            </>
          ) : (
            <div className="w-full bg-[#003909] text-white p-5 rounded-2xl shadow-md border border-[#a3f69c]/30 flex flex-col items-center text-center animate-in fade-in duration-300">
              <span className="material-symbols-outlined text-4xl text-[#a3f69c] mb-2 icon-fill">
                task_alt
              </span>
              <h4 className="text-[18px] font-bold mb-1">
                Attendance Checked Out Successfully
              </h4>
              <p className="text-[13px] text-white/80 max-w-sm mb-4">
                Your daily log and collections have been reconciled with headquarters. Have a restful evening!
              </p>
              <div className="flex gap-2 w-full max-w-xs">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="flex-1 h-11 bg-white text-[#000666] rounded-full text-[13px] font-bold hover:bg-[#f3f3f3]"
                >
                  Log Out
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="flex-1 h-11 bg-transparent border border-white text-white rounded-full text-[13px] font-medium hover:bg-white/10"
                >
                  Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
