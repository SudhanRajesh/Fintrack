import React, { useMemo, useState } from 'react';
import { TabType, ActivityFeedItem, Campaign, Task, User } from '../types';

type AttendanceRecord = {
  employeeId: string;
  loginAt?: string;
  logoutAt?: string;
};

interface OverviewViewProps {
  onNavigate: (tab: TabType) => void;
  activityFeed: ActivityFeedItem[];
  campaigns: Campaign[];
  tasks: Task[];
  users: User[];
  attendance: AttendanceRecord[];
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onNavigate,
  activityFeed,
  campaigns,
  tasks,
  users,
  attendance
}) => {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedUserId, setSelectedUserId] = useState('all');
  const [notificationBanner, setNotificationBanner] = useState<string | null>(null);

  const dateOf = (value?: string) => value?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const taskDate = (task: Task) => {
    const createdAt = task.createdAt || '';
    const createdDate = dateOf(createdAt);
    if (createdDate) return createdDate;
    const legacyTimestamp = (task.comments || [])
      .map((comment) => comment.id.match(/\d{13}/)?.[0])
      .find(Boolean);
    if (legacyTimestamp) return dateOf(new Date(Number(legacyTimestamp)).toISOString());
    if (createdAt.toLowerCase() === 'just now' || createdAt.toLowerCase() === 'today') {
      return new Date().toISOString().slice(0, 10);
    }
    return dateOf(task.dueDate);
  };
  const selectedUser = selectedUserId === 'all' ? undefined : users.find((user) => user.id === selectedUserId);
  const selectedEmployeeId = selectedUser?.employeeId;
  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesUser = !selectedEmployeeId || task.assignedUser === selectedEmployeeId || task.assignedUser === selectedUser?.name;
    return taskDate(task) === selectedDate && matchesUser;
  }), [tasks, selectedDate, selectedEmployeeId, selectedUser?.name]);
  const filteredAttendance = useMemo(() => attendance.filter((record) => {
    return dateOf(record.loginAt) === selectedDate && (!selectedEmployeeId || record.employeeId === selectedEmployeeId);
  }), [attendance, selectedDate, selectedEmployeeId]);
  const activeUserCount = filteredAttendance.filter((record) => record.loginAt && !record.logoutAt).length;
  const totalAgentCount = selectedUser ? 1 : users.length;
  const inactiveUserCount = Math.max(totalAgentCount - activeUserCount, 0);
  const completedTaskCount = filteredTasks.filter((task) => (task.status || '').toLowerCase() === 'completed').length;
  const pendingTaskCount = filteredTasks.filter((task) => !['completed', 'cancelled'].includes((task.status || '').toLowerCase())).length;
  const trendBars = useMemo(() => {
    const bars = Array.from({ length: 7 }, (_, index) => ({ label: `${index * 4}:00`, count: 0 }));
    filteredTasks.filter((task) => (task.status || '').toLowerCase() === 'completed').forEach((task) => {
      const parsedDate = new Date(task.createdAt || task.dueDate);
      const hour = Number.isNaN(parsedDate.getTime()) ? 0 : parsedDate.getHours();
      bars[Math.min(Math.floor(hour / 4), 6)].count += 1;
    });
    const maxCount = Math.max(...bars.map((bar) => bar.count), 1);
    return bars.map((bar) => ({ ...bar, value: (bar.count / maxCount) * 100 }));
  }, [filteredTasks]);
  const campaignMetrics = campaigns.map((campaign) => {
    const campaignTasks = filteredTasks.filter((task) => task.campaign === campaign.name);
    const completed = campaignTasks.filter((task) => (task.status || '').toLowerCase() === 'completed').length;
    return { ...campaign, taskCount: campaignTasks.length, efficiency: campaignTasks.length ? Math.round((completed / campaignTasks.length) * 100) : 0 };
  });

  const handleExport = () => {
    const csvContent = `Metric,Value\nTotal Agents,${totalAgentCount}\nActive Agents,${activeUserCount}\nTotal Tasks,${filteredTasks.length}\nCompleted Tasks,${completedTaskCount}\nPending Tasks,${pendingTaskCount}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `FinTrack_Overview_Metrics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotificationBanner('Overview metrics exported to CSV successfully!');
    setTimeout(() => setNotificationBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notificationBanner && (
        <div className="bg-[#131b2e] text-white px-4 py-3 rounded-lg shadow-lg flex items-center justify-between text-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#4edea3] text-lg">check_circle</span>
            <span>{notificationBanner}</span>
          </div>
          <button onClick={() => setNotificationBanner(null)} className="text-gray-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight">Overview</h2>
          <p className="text-[15px] text-[#45464d] mt-1">Real-time collection operations metrics.</p>
        </div>
        <div className="flex gap-3 items-center relative">
          <label className="flex items-center gap-2 text-[12px] font-semibold text-[#45464d]">
            Date
            <input aria-label="Dashboard date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="px-3 py-2 bg-white border border-[#c6c6cd] rounded-lg text-[13px] text-[#191c1e] card-shadow" />
          </label>
          <label className="flex items-center gap-2 text-[12px] font-semibold text-[#45464d]">
            Agent
            <select aria-label="Dashboard agent" value={selectedUserId} onChange={(event) => setSelectedUserId(event.target.value)} className="px-3 py-2 bg-white border border-[#c6c6cd] rounded-lg text-[13px] text-[#191c1e] card-shadow">
              <option value="all">All agents</option>
              {users.map((user) => <option key={user.id} value={user.id}>{user.employeeId} - {user.name}</option>)}
            </select>
          </label>

          <button
            id="overview-export-btn"
            onClick={handleExport}
            className="px-4 py-2 bg-[#131b2e] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 hover:bg-[#2170e4] transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Export
          </button>
        </div>
      </div>

      {/* Bento Grid Top Row (4 Stat Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* Stat 1: Total Active Users */}
        <div
          onClick={() => onNavigate('users')}
          className="bg-white border border-[#c6c6cd]/80 rounded-xl p-5 card-shadow card-shadow-hover transition-all relative overflow-hidden group cursor-pointer hover:border-[#2170e4]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-5xl">group</span>
          </div>
          <p className="text-[11px] font-semibold text-[#45464d] uppercase tracking-wider">
            Total Agents
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-[32px] font-bold text-[#191c1e] font-data-mono">{totalAgentCount}</h3>
          </div>
        </div>

        {/* Stat 2: Active agents */}
        <div
          onClick={() => onNavigate('tasks')}
          className="bg-white border border-[#c6c6cd]/80 rounded-xl p-5 card-shadow card-shadow-hover transition-all relative overflow-hidden group cursor-pointer hover:border-[#2170e4]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-5xl">check_circle</span>
          </div>
          <p className="text-[11px] font-semibold text-[#45464d] uppercase tracking-wider">
            Active Agents
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-[32px] font-bold text-[#191c1e] font-data-mono">{activeUserCount}</h3>
          </div>
        </div>

        {/* Stat 3: Current In-Transit */}
        <div
          onClick={() => onNavigate('live-dashboard')}
          className="bg-white border border-[#c6c6cd]/80 rounded-xl p-5 card-shadow card-shadow-hover transition-all relative overflow-hidden group cursor-pointer hover:border-[#2170e4]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-5xl">local_shipping</span>
          </div>
          <p className="text-[11px] font-semibold text-[#45464d] uppercase tracking-wider">
            Total Tasks
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-[32px] font-bold text-[#191c1e] font-data-mono">{filteredTasks.length}</h3>
          </div>
        </div>

        {/* Stat 4: Completed tasks */}
        <div
          onClick={() => onNavigate('live-tracking')}
          className="bg-white border border-[#c6c6cd]/80 rounded-xl p-5 card-shadow card-shadow-hover transition-all relative overflow-hidden group cursor-pointer hover:border-[#2170e4]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-5xl">satellite_alt</span>
          </div>
          <p className="text-[11px] font-semibold text-[#45464d] uppercase tracking-wider">
            Completed Tasks
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-[32px] font-bold text-[#191c1e] font-data-mono">{completedTaskCount}</h3>
          </div>
        </div>

        {/* Stat 5: Pending tasks */}
        <div
          onClick={() => onNavigate('tasks')}
          className="bg-white border border-[#c6c6cd]/80 rounded-xl p-5 card-shadow card-shadow-hover transition-all relative overflow-hidden group cursor-pointer hover:border-[#2170e4]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-5xl">pending_actions</span>
          </div>
          <p className="text-[11px] font-semibold text-[#45464d] uppercase tracking-wider">
            Pending Tasks
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-[32px] font-bold text-[#191c1e] font-data-mono">{pendingTaskCount}</h3>
          </div>
        </div>
      </div>

      {/* Main Chart & Activity Feed Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Task Completion Trends */}
        <div className="lg:col-span-8 bg-white border border-[#c6c6cd]/80 rounded-xl p-6 card-shadow flex flex-col justify-between min-h-[380px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-[18px] font-bold text-[#191c1e]">Task Completion Trends</h3>
              <p className="text-[12px] text-gray-500">Volumetric field assignment fulfillment comparison</p>
            </div>
            <div className="flex gap-2">
              <span className="text-[11px] font-semibold text-[#45464d]">{selectedDate}</span>
            </div>
          </div>

          {/* Interactive Bar Chart */}
          <div className="flex-1 relative w-full rounded-lg border border-[#c6c6cd]/40 bg-[#f7f9fb] p-6 flex items-end justify-between gap-4 overflow-hidden">
            {/* Background subtle base shade */}
            <div className="w-full h-1/4 bg-[#adc6ff]/20 rounded-t absolute bottom-0 left-0 pointer-events-none"></div>

            {trendBars.map((bar, idx) => (
              <div
                key={bar.label}
                onMouseEnter={() => setHoveredBarIndex(idx)}
                onMouseLeave={() => setHoveredBarIndex(null)}
                className="flex-1 flex flex-col items-center h-full justify-end relative z-10 cursor-pointer group"
              >
                {/* Tooltip on hover */}
                {hoveredBarIndex === idx && (
                  <div className="absolute -top-10 bg-[#131b2e] text-white px-2.5 py-1 rounded text-xs shadow-lg font-data-mono whitespace-nowrap z-30 animate-in fade-in duration-100">
                    {bar.label}: {bar.count} completed
                  </div>
                )}
                {/* Bar */}
                <div
                  style={{ height: `${bar.value}%` }}
                  className="w-full max-w-[48px] bg-[#2170e4] rounded-t transition-all duration-300 group-hover:bg-[#0058be] group-hover:scale-y-105"
                ></div>
                <span className="text-[11px] font-semibold text-[#45464d] mt-2 group-hover:text-[#191c1e]">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="lg:col-span-4 bg-white border border-[#c6c6cd]/80 rounded-xl p-6 card-shadow flex flex-col max-h-[420px]">
          <div className="flex justify-between items-center mb-5 shrink-0">
            <h3 className="text-[18px] font-bold text-[#191c1e]">Activity Feed</h3>
            <span className="text-[11px] text-[#0058be] font-semibold cursor-pointer hover:underline" onClick={() => onNavigate('tasks')}>
              View All
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {activityFeed.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 items-start border-b border-[#c6c6cd]/30 pb-3 last:border-0 hover:bg-[#f2f4f6]/50 p-1.5 rounded transition-colors"
              >
                <div className={`w-8 h-8 rounded-full ${item.iconBg} flex items-center justify-center shrink-0 ${item.iconColor}`}>
                  <span className="material-symbols-outlined text-sm">{item.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] text-[#191c1e]">
                    <span className="font-bold">{item.actor}</span> {item.action}{' '}
                    {item.target && <span className="font-data-mono font-semibold text-[#2170e4]">{item.target}</span>}
                  </p>
                  <p className="text-[11px] text-[#45464d] mt-0.5">
                    {item.timeAgo} {item.location && `• ${item.location}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Campaign Efficiency & Attendance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Campaign Efficiency */}
        <div className="md:col-span-6 bg-white border border-[#c6c6cd]/80 rounded-xl p-6 card-shadow flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-[18px] font-bold text-[#191c1e] mb-1">Efficiency by Campaign</h3>
            <p className="text-[12px] text-gray-500 mb-6">Target recovery fulfillment percentage across active campaigns</p>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {campaigns.map((campaign) => (
              <div key={campaign.id}>
                <div className="flex justify-between text-[13px] mb-1.5">
                  <span className="font-medium text-gray-700">{campaign.name}</span>
                  <span className="font-data-mono text-[#0058be] font-bold">{campaign.efficiency}%</span>
                </div>
                <div className="w-full bg-[#eceef0] rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-[#2170e4] h-2.5 rounded-full transition-all duration-700"
                    style={{ width: `${campaign.efficiency}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Summary */}
        <div className="md:col-span-6 bg-white border border-[#c6c6cd]/80 rounded-xl p-6 card-shadow flex flex-col justify-between">
          <div>
            <h3 className="text-[18px] font-bold text-[#191c1e] mb-1">Attendance Summary</h3>
            <p className="text-[12px] text-gray-500 mb-6">Real-time personnel muster and active shift status</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#f7f9fb] p-5 rounded-lg border border-[#c6c6cd]/60 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-3xl text-[#4edea3] mb-2">how_to_reg</span>
              <span className="text-[32px] font-bold text-[#191c1e] font-data-mono">{activeUserCount}</span>
              <span className="text-[11px] font-bold text-[#45464d] tracking-wider uppercase mt-1">Clocked In</span>
            </div>
            <div className="bg-[#f7f9fb] p-5 rounded-lg border border-[#c6c6cd]/60 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-3xl text-[#ba1a1a] mb-2">person_off</span>
              <span className="text-[32px] font-bold text-[#191c1e] font-data-mono">{inactiveUserCount}</span>
              <span className="text-[11px] font-bold text-[#45464d] tracking-wider uppercase mt-1">Absent / Late</span>
            </div>

            <div className="col-span-2 mt-2">
              <div className="flex items-center gap-3 bg-[#f2f4f6] p-3 rounded-lg text-[13px] border border-[#c6c6cd]/50 text-gray-800">
                <span className="material-symbols-outlined text-[#0058be]">info</span>
                <span>
                  {activeUserCount} of {selectedUserId === 'all' ? users.length : 1} selected agents are currently punched in.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
