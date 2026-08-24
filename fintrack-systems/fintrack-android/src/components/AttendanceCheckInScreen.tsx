import React, { useState, useEffect } from 'react';
import { ASSETS } from '../data/mockData';
import { AttendanceRecord, ScreenType } from '../types';

interface AttendanceCheckInProps {
  attendance: AttendanceRecord;
  onConfirmCheckIn: (newTime: string) => void;
  onNavigate: (screen: ScreenType) => void;
}

export const AttendanceCheckInScreen: React.FC<AttendanceCheckInProps> = ({
  attendance,
  onConfirmCheckIn,
  onNavigate,
}) => {
  const [currentTime, setCurrentTime] = useState('08:45 AM');
  const [currentDate, setCurrentDate] = useState('Aug 18, 2026');
  const [isCheckedInState, setIsCheckedInState] = useState(attendance.isCheckedIn);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccessOverlay(true);
      setIsCheckedInState(true);
      onConfirmCheckIn(currentTime);

      setTimeout(() => {
        setShowSuccessOverlay(false);
        onNavigate('tasks');
      }, 1800);
    }, 500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-24 relative overflow-hidden">
      {/* Decorative Background Element */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden flex justify-center items-center opacity-15">
        <div className="w-[140vw] h-[140vw] max-w-[800px] max-h-[800px] rounded-full bg-gradient-to-tr from-[#1a237e] to-transparent blur-3xl translate-y-1/4" />
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-md mx-auto w-full z-10 relative">
        <div className="w-full bg-white rounded-2xl shadow-md border border-[#e2e2e2] overflow-hidden backdrop-blur-xs relative">
          {/* Card Header */}
          <div className="p-6 text-center border-b border-[#eeeeee]">
            <h2 className="text-[26px] font-bold text-[#000666] mb-1">
              Attendance
            </h2>
            <p className="text-[14px] text-[#454652]">
              {isCheckedInState ? "You are checked in for today's assignments." : "Ready for today's assignments."}
            </p>
          </div>

          <div className="p-6 flex flex-col gap-4">
            {/* Time & Date */}
            <div className="flex items-center justify-between p-4 bg-[#f3f3f3] rounded-xl shadow-xs border border-[#eeeeee]">
              <div className="flex items-center gap-3 text-[#000666]">
                <span className="material-symbols-outlined text-[28px]">
                  schedule
                </span>
                <div>
                  <div className="text-[20px] font-bold text-[#1a1c1c]" id="current-time">
                    {currentTime}
                  </div>
                  <div className="text-[12px] text-[#454652]" id="current-date">
                    {currentDate}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#cfe6f2] text-[#000666]">
                  Live Clock
                </span>
              </div>
            </div>

            {/* GPS Location */}
            <div className="flex items-start gap-3 p-4 bg-[#f3f3f3] rounded-xl shadow-xs border border-[#eeeeee]">
              <span className="material-symbols-outlined text-[#4c616c] mt-0.5 text-[24px]">
                my_location
              </span>
              <div className="flex-1">
                <div className="text-[15px] font-semibold text-[#1a1c1c]">
                  Location Verified
                </div>
                <div className="text-[13px] text-[#454652] mt-0.5">
                  Lat: {attendance.coordinates.lat}
                </div>
                <div className="text-[13px] text-[#454652]">
                  Lng: {attendance.coordinates.lng}
                </div>
                <div className="text-[12px] text-[#005312] font-semibold mt-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#005312] inline-block animate-pulse" />
                  High Accuracy (GPS Active)
                </div>
              </div>
            </div>

            {/* Map Context */}
            <div className="h-36 w-full rounded-xl bg-[#e2e2e2] shadow-xs border border-[#c6c5d4] overflow-hidden relative group">
              <img
                src={ASSETS.mapAttendance}
                alt="Attendance location map"
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/5" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-10 h-10 rounded-full bg-[#000666]/20 animate-ping" />
                  <span className="material-symbols-outlined text-[#000666] text-4xl relative z-10 icon-fill">
                    location_pin
                  </span>
                </div>
              </div>
              <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-medium text-[#1a1c1c] border border-black/5">
                Apex HQ Radius: 50m
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="p-6 pt-0">
            <button
              onClick={handleCheckIn}
              disabled={isProcessing}
              className="w-full h-14 bg-[#000666] text-white rounded-full text-[14px] font-bold tracking-wider shadow-md hover:bg-[#1a237e] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 uppercase"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isCheckedInState ? 'restart_alt' : 'how_to_reg'}
              </span>
              {isCheckedInState ? 'Update / Re-Confirm Check-In' : 'Confirm Check-In'}
            </button>

            {isCheckedInState && (
              <button
                onClick={() => onNavigate('checkout')}
                className="mt-3 w-full h-12 border-2 border-[#000666] text-[#000666] rounded-full text-[14px] font-semibold hover:bg-[#f3f3f3] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  logout
                </span>
                Go to Checkout Summary
              </button>
            )}
          </div>

          {/* Success Overlay */}
          {showSuccessOverlay && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center z-20 p-6 text-center animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-[#003909] text-white flex items-center justify-center mb-4 shadow-lg scale-100 transition-transform">
                <span className="material-symbols-outlined text-4xl icon-fill">
                  check_circle
                </span>
              </div>
              <h3 className="text-[20px] font-bold text-[#000666] mb-1">
                Checked In Successfully
              </h3>
              <p className="text-[14px] text-[#454652]">
                Routing to Today's Task List...
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
