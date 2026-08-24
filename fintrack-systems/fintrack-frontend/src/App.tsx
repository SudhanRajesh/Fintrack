/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { TabType, Task, User, OperationalLog, Campaign, ReportType } from './types';
import { dashboardApi } from './api';
import { Sidebar } from './components/Sidebar';
import { TopAppBar } from './components/TopAppBar';
import { OverviewView } from './components/OverviewView';
import { LiveDashboardView } from './components/LiveDashboardView';
import { LiveTrackingView } from './components/LiveTrackingView';
import { TaskManagementView } from './components/TaskManagementView';
import { UserManagementView } from './components/UserManagementView';
import { CampaignManagementView } from './components/CampaignManagementView';
import { ReportsHubView } from './components/ReportsHubView';
import { DetailedOperationalReportView } from './components/DetailedOperationalReportView';
import { SettingsModal } from './components/SettingsModal';
import { SupportModal } from './components/SupportModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [activeReport, setActiveReport] = useState<ReportType>('task-details');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activityFeed, setActivityFeed] = useState<import('./types').ActivityFeedItem[]>([]);
  const [logs, setLogs] = useState<OperationalLog[]>([]);
  const [attendance, setAttendance] = useState<import('./api').DashboardBootstrap['attendance']>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  useEffect(() => {
    const loadDashboardData = () => dashboardApi.bootstrap()
      .then((data) => {
        setLoadError(null);
        setCampaigns(data.campaigns);
        const activeEmployeeIds = new Set(
          data.attendance
            .filter((record) => record.loginAt && !record.logoutAt)
            .map((record) => record.employeeId)
        );
        const latestLocations = new Map<string, OperationalLog>();
        data.logs.forEach((log) => {
          if (log.latitude === undefined || log.longitude === undefined || (log.latitude === 0 && log.longitude === 0)) return;
          if (!latestLocations.has(log.userId) || new Date(log.dateTime).getTime() > new Date(latestLocations.get(log.userId)!.dateTime).getTime()) {
            latestLocations.set(log.userId, log);
          }
        });
        setUsers(data.users.map((user) => {
          const latest = latestLocations.get(user.employeeId);
          const latestAttendance = data.attendance.find((record) => record.employeeId === user.employeeId);
          const latitude = latest?.latitude ?? Number(latestAttendance?.loginLatitude);
          const longitude = latest?.longitude ?? Number(latestAttendance?.loginLongitude);
          if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
            return {
              ...user,
              isActive: activeEmployeeIds.has(user.employeeId),
              batteryPercent: undefined,
              batterySource: undefined,
              statusType: activeEmployeeIds.has(user.employeeId) ? 'Active' : 'Offline',
              lastLocation: user.lastLocation || 'Location unavailable',
            };
          }
          return {
            ...user,
            isActive: activeEmployeeIds.has(user.employeeId),
            batteryPercent: latest?.batteryPercent,
            batterySource: latest?.batterySource,
            lat: latitude,
            lng: longitude,
            lastLocation: latest?.location || latestAttendance?.loginLocation || user.lastLocation,
            lastGpsUpdate: latest?.recordedAt || latest?.dateTime || latestAttendance?.loginAt,
            statusType: !activeEmployeeIds.has(user.employeeId) ? 'Offline' : latest?.status === 'Speeding' ? 'Overspeed' : 'Active',
          };
        }));
        setTasks(data.tasks);
        setLogs(data.logs);
        setActivityFeed(data.activityFeed);
        setAttendance(data.attendance);
      })
      .catch(() => setLoadError('Unable to connect to the FinTrack backend. Start the API server and reload.'))
      .finally(() => setIsLoading(false));

    loadDashboardData();
    const refreshTimer = window.setInterval(loadDashboardData, 5000);
    return () => window.clearInterval(refreshTimer);
  }, []);

  // Task operations
  const handleAddTask = async (newTask: Task) => {
    const savedTask = await dashboardApi.createTask(newTask);
    setTasks((prev) => [savedTask, ...prev]);
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    const savedTask = await dashboardApi.updateTask(updatedTask);
    setTasks((prev) => prev.map((t) => (t.id === savedTask.id ? savedTask : t)));
  };

  const handleDeleteTask = async (taskId: string) => {
    await dashboardApi.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // User operations
  const handleAddUser = async (newUser: User) => {
    const savedUser = await dashboardApi.createUser(newUser);
    setUsers((prev) => [savedUser, ...prev]);
  };

  const handleToggleUserActive = async (userId: string) => {
    const user = users.find((item) => item.id === userId);
    if (!user) return;
    const savedUser = await dashboardApi.updateUser({ ...user, isActive: !user.isActive });
    setUsers((prev) => prev.map((u) => (u.id === savedUser.id ? savedUser : u)));
  };

  const handleDeleteUser = async (userId: string) => {
    await dashboardApi.deleteUser(userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleAddCampaign = async (campaign: Campaign) => {
    const savedCampaign = await dashboardApi.createCampaign(campaign);
    setCampaigns((prev) => [...prev, savedCampaign]);
  };

  const handleUpdateUser = async (updatedUser: User) => {
    const savedUser = await dashboardApi.updateUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === savedUser.id ? savedUser : u)));
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex text-[#191c1e]">
      {isLoading && <div className="fixed inset-0 z-[100] bg-[#f7f9fb] flex items-center justify-center text-sm font-semibold text-[#45464d]">Loading FinTrack data...</div>}
      {loadError && <div className="fixed top-4 right-4 z-[110] bg-[#ffdad6] text-[#ba1a1a] px-4 py-3 rounded-lg shadow-lg text-sm">{loadError}</div>}
      {/* Docked Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setSearchQuery('');
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-[280px] min-w-0 flex flex-col min-h-screen">
        {/* Top App Bar */}
        <TopAppBar
          currentTab={currentTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectTab={setCurrentTab}
        />

        {/* Dynamic Page Views */}
        <main
          className={`flex-1 ${
            currentTab === 'live-dashboard' ? 'p-6 overflow-hidden' : 'p-6 lg:p-8 overflow-y-auto'
          }`}
        >
          {currentTab === 'dashboard' && (
            <OverviewView
              onNavigate={setCurrentTab}
              activityFeed={activityFeed}
              campaigns={campaigns}
              tasks={tasks}
              users={users}
              attendance={attendance}
            />
          )}

          {currentTab === 'live-dashboard' && (
            <LiveDashboardView
              users={users}
              tasks={tasks}
              logs={logs}
              searchQuery={searchQuery}
            />
          )}

          {currentTab === 'live-tracking' && (
            <LiveTrackingView users={users} tasks={tasks} logs={logs} />
          )}

          {currentTab === 'tasks' && (
            <TaskManagementView
              tasks={tasks}
              users={users}
              campaigns={campaigns.map((campaign) => campaign.name)}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {currentTab === 'users' && (
            <UserManagementView
              users={users}
              campaigns={campaigns.map((campaign) => campaign.name)}
              onAddUser={handleAddUser}
              onToggleUserActive={handleToggleUserActive}
              onDeleteUser={handleDeleteUser}
              onUpdateUser={handleUpdateUser}
            />
          )}

          {currentTab === 'campaigns' && (
            <CampaignManagementView campaigns={campaigns} onAddCampaign={handleAddCampaign} />
          )}

          {currentTab === 'reports' && (
            <ReportsHubView onNavigate={setCurrentTab} onOpenReport={(reportType) => {
              setActiveReport(reportType);
              setCurrentTab('detailed-report');
            }} />
          )}

          {currentTab === 'detailed-report' && (
            <DetailedOperationalReportView
              onNavigate={setCurrentTab}
              logs={logs}
              tasks={tasks}
              users={users}
              campaigns={campaigns}
              reportType={activeReport}
              attendance={attendance}
            />
          )}
        </main>
      </div>

      {/* Global Settings & Support Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />
    </div>
  );
}
