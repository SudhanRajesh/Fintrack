import React from 'react';
import { TaskItem, AttendanceRecord, ScreenType } from '../types';

interface DashboardScreenProps {
  attendance: AttendanceRecord;
  tasks: TaskItem[];
  distanceCoveredKm: number;
  onNavigate: (screen: ScreenType) => void;
  onSelectTask: (task: TaskItem) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  attendance,
  tasks,
  distanceCoveredKm,
  onNavigate,
  onSelectTask,
}) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const nextTask = tasks.find((t) => t.status === 'new' || t.status === 'in_progress') || tasks[0];

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-24">
      <main className="px-4 py-4 max-w-md md:max-w-3xl mx-auto w-full space-y-4">
        {/* Attendance Summary Card */}
        <section
          onClick={() => onNavigate('attendance_checkin')}
          className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] p-4 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#1a1c1c]">
                Attendance
              </h2>
              <p className="text-[14px] text-[#454652] mt-0.5">
                {attendance.isCheckedIn
                  ? `Checked In at ${attendance.checkInTime}`
                  : 'Not Checked In Yet'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#003909] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined icon-fill text-[24px]">
                how_to_reg
              </span>
            </div>
          </div>
        </section>

        {/* Bento Grid Metrics */}
        <section className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {/* Total Tasks (Navy) */}
          <div
            onClick={() => onNavigate('tasks')}
            className="bg-[#1a237e] rounded-xl p-4 flex flex-col justify-between shadow-xs col-span-1 min-h-[124px] cursor-pointer hover:opacity-95 transition-opacity text-white"
          >
            <div className="flex items-start justify-between">
              <span className="material-symbols-outlined text-[#8690ee] text-[24px]">
                assignment
              </span>
            </div>
            <div className="mt-2">
              <div className="text-[28px] font-bold text-white leading-tight">
                {totalTasks}
              </div>
              <div className="text-[12px] text-[#bdc2ff] font-medium">
                Total Tasks
              </div>
            </div>
          </div>

          {/* Completed Tasks (White/Green) */}
          <div
            onClick={() => onNavigate('tasks')}
            className="bg-white rounded-xl p-4 flex flex-col justify-between shadow-xs border border-[#c6c5d4] col-span-1 min-h-[124px] cursor-pointer hover:border-[#767683] transition-colors"
          >
            <div className="flex items-start justify-between">
              <span className="material-symbols-outlined text-[#005312] text-[24px] icon-fill">
                task_alt
              </span>
            </div>
            <div className="mt-2">
              <div className="text-[28px] font-bold text-[#1a1c1c] leading-tight">
                {completedTasks}
              </div>
              <div className="text-[12px] text-[#454652] font-medium">
                Completed
              </div>
            </div>
          </div>

          {/* Distance Covered (Light Blue - spans 2 on mobile) */}
          <div className="bg-[#cfe6f2] rounded-xl p-4 flex flex-col justify-between shadow-xs col-span-2 md:col-span-1 min-h-[124px]">
            <div className="flex items-start justify-between">
              <span className="material-symbols-outlined text-[#526772] text-[24px]">
                directions_run
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <div className="text-[28px] font-bold text-[#071e27] leading-tight">
                  {distanceCoveredKm}
                </div>
                <div className="text-[12px] text-[#354a53] font-medium">
                  Distance Covered
                </div>
              </div>
              <span className="text-[16px] font-semibold text-[#354a53] mb-0.5">
                km
              </span>
            </div>
          </div>
        </section>

        {/* Next Assignment Card */}
        {nextTask && (
          <section className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] overflow-hidden">
            <div className="p-3.5 border-b border-[#eeeeee] bg-[#ffffff] flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#1a1c1c] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#000666] text-[20px]">
                  pending_actions
                </span>
                Next Assignment
              </h2>
              <span className="text-[11px] font-mono text-[#767683] bg-[#f3f3f3] px-2 py-0.5 rounded">
                #{nextTask.id}
              </span>
            </div>

            <div className="p-4 space-y-3.5">
              <div>
                <h3 className="text-[18px] font-bold text-[#1a1c1c]">
                  {nextTask.customerName} - {nextTask.district}
                </h3>
                <p className="text-[14px] text-[#454652] mt-0.5">
                  {nextTask.address}
                </p>
                <p className="text-[12px] text-[#767683]">
                  Landmark: {nextTask.landmark}
                </p>
              </div>

              <div className="flex gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#ffdad6] text-[#93000a] text-[12px] font-medium">
                  High Priority
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#e8e8e8] text-[#454652] text-[12px] font-medium">
                  Due {nextTask.dueDate.split(' ')[1] || '14:00'}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#e0e0ff] text-[#000767] text-[12px] font-semibold ml-auto">
                  {nextTask.currency}{nextTask.amountDue.toLocaleString()}
                </span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => {
                    onSelectTask(nextTask);
                    onNavigate('task_details');
                  }}
                  className="flex-1 bg-[#000666] text-white h-12 rounded-full text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-[#1a237e] active:scale-95 transition-all shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    navigation
                  </span>
                  Start Route
                </button>
                <button
                  onClick={() => {
                    onSelectTask(nextTask);
                    onNavigate('task_details');
                  }}
                  aria-label="View task info"
                  className="w-12 h-12 rounded-full border-2 border-[#c6c5d4] text-[#000666] flex items-center justify-center hover:bg-[#e2e2e2] active:scale-95 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    info
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Quick Actions Strip */}
        <section className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] p-4">
          <h3 className="text-[14px] font-semibold text-[#1a1c1c] mb-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onNavigate('tasks')}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] hover:bg-[#e2e2e2] transition-colors cursor-pointer text-center"
            >
              <span className="material-symbols-outlined text-[#000666] text-[22px] mb-1">
                format_list_bulleted
              </span>
              <span className="text-[12px] font-medium text-[#1a1c1c]">View All Tasks</span>
            </button>

            <button
              onClick={() => onNavigate('checkout')}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] hover:bg-[#e2e2e2] transition-colors cursor-pointer text-center"
            >
              <span className="material-symbols-outlined text-[#000666] text-[22px] mb-1">
                fact_check
              </span>
              <span className="text-[12px] font-medium text-[#1a1c1c]">End of Day</span>
            </button>

            <button
              onClick={() => onNavigate('attendance_checkin')}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] hover:bg-[#e2e2e2] transition-colors cursor-pointer text-center"
            >
              <span className="material-symbols-outlined text-[#005312] text-[22px] mb-1 icon-fill">
                verified_user
              </span>
              <span className="text-[12px] font-medium text-[#1a1c1c]">Check-In Status</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
