import React, { useEffect, useRef, useState } from 'react';
import { ScreenType, TaskItem, AttendanceRecord, AgentProfile } from './types';
import { mobileApi } from './api';
import { enqueueGps, flushGpsQueue, queuedGpsCount, GpsTelemetry } from './services/gpsQueue';
import { registerPlugin, Capacitor } from '@capacitor/core';
import { BackgroundGeolocationPlugin } from '@capacitor-community/background-geolocation';
import { Header } from './components/Header';
import { BottomNavBar } from './components/BottomNavBar';
import { LoginScreen } from './components/LoginScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { AttendanceCheckInScreen } from './components/AttendanceCheckInScreen';
import { TasksScreen } from './components/TasksScreen';
import { TaskDetailsScreen } from './components/TaskDetailsScreen';
import { CompleteTaskScreen } from './components/CompleteTaskScreen';
import { MarkPendingScreen } from './components/MarkPendingScreen';
import { CheckoutScreen } from './components/CheckoutScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ScreenSwitcher } from './components/ScreenSwitcher';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('login');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord>({ isCheckedIn: false, checkInTime: '', checkInDate: '', locationName: '', coordinates: { lat: '', lng: '' }, accuracy: '' });
  const [profile, setProfile] = useState<AgentProfile>({ name: '', employeeId: '', role: '', branch: '', zone: '', phone: '', email: '', avatarUrl: '', totalTasksToday: 0, completedTasksToday: 0, pendingTasksToday: 0, distanceCoveredKm: 0, gpsActive: false, lastSyncTime: '' });
  const [screenHistory, setScreenHistory] = useState<ScreenType[]>(['login']);

  const gpsTimer = useRef<number | null>(null);
  const bgWatcherId = useRef<string | null>(null);
  const lastSentTime = useRef<number>(0);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);

  const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>("BackgroundGeolocation");

  const getCurrentPosition = (): Promise<{ latitude?: number; longitude?: number; accuracy?: number; speedKmh?: number; heading?: number }> => new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({});
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        speedKmh: position.coords.speed == null ? undefined : Math.max(0, position.coords.speed * 3.6),
        heading: position.coords.heading == null ? undefined : position.coords.heading,
      }),
      () => resolve({}),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  const getBatteryReading = async (): Promise<{ batteryPercent?: number; batterySource: 'device' | 'desktop-test' }> => {
    const batteryNavigator = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number }>;
    };
    if (!batteryNavigator.getBattery) {
      return import.meta.env.DEV
        ? { batteryPercent: 75, batterySource: 'desktop-test' }
        : { batterySource: 'device' };
    }
    try {
      const battery = await batteryNavigator.getBattery();
      return { batteryPercent: Math.round(battery.level * 100), batterySource: 'device' };
    } catch {
      return import.meta.env.DEV
        ? { batteryPercent: 75, batterySource: 'desktop-test' }
        : { batterySource: 'device' };
    }
  };

  const updateQueueCount = async () => {
    try {
      const count = await queuedGpsCount();
      setPendingQueueCount(count);
    } catch (err) {
      console.error("Failed to update queue count", err);
    }
  };

  useEffect(() => {
    updateQueueCount();
    const interval = setInterval(() => {
      updateQueueCount();
      if (navigator.onLine && attendance.isCheckedIn) {
        flushGpsQueue(async (telemetry) => { await mobileApi.recordGps(telemetry); })
          .then(updateQueueCount)
          .catch(() => 0);
      }
    }, 10_000);
    return () => clearInterval(interval);
  }, [attendance.isCheckedIn]);

  const sendOrQueueGps = async (telemetry: GpsTelemetry) => {
    try {
      await mobileApi.recordGps(telemetry);
    } catch {
      await enqueueGps(telemetry);
    } finally {
      await updateQueueCount();
    }
  };

  const captureGps = async () => {
    if (!profile.employeeId || !attendance.isCheckedIn) return;
    const [freshPosition, battery] = await Promise.all([getCurrentPosition(), getBatteryReading()]);
    const storedLatitude = Number(attendance.coordinates.lat);
    const storedLongitude = Number(attendance.coordinates.lng);
    const position = freshPosition.latitude !== undefined && freshPosition.longitude !== undefined
      ? freshPosition
      : !Number.isNaN(storedLatitude) && !Number.isNaN(storedLongitude)
        ? { latitude: storedLatitude, longitude: storedLongitude }
        : freshPosition;
    if (position.latitude === undefined || position.longitude === undefined) return;
    const recordedAt = new Date().toISOString();
    await sendOrQueueGps({ employeeId: profile.employeeId, eventId: `gps-${profile.employeeId}-${recordedAt}`, campaign: profile.campaign, latitude: position.latitude, longitude: position.longitude, accuracy: position.accuracy, speedKmh: position.speedKmh, heading: position.heading, ...battery, recordedAt });
  };

  useEffect(() => {
    if (!attendance.isCheckedIn || !profile.employeeId) {
      if (gpsTimer.current !== null) window.clearInterval(gpsTimer.current);
      gpsTimer.current = null;
      if (bgWatcherId.current !== null) {
        BackgroundGeolocation.removeWatcher({ id: bgWatcherId.current });
        bgWatcherId.current = null;
      }
      return;
    }

    const syncQueue = () => flushGpsQueue(async (telemetry) => { await mobileApi.recordGps(telemetry); })
      .then(updateQueueCount)
      .catch(() => 0);
      
    syncQueue();
    window.addEventListener('online', syncQueue);

    if (Capacitor.isNativePlatform()) {
      BackgroundGeolocation.addWatcher(
        {
          backgroundMessage: "FinTrack is tracking your location for task attendance in the background.",
          backgroundTitle: "FinTrack GPS Active",
          requestPermissions: true,
          stale: false,
          distanceFilter: 0
        },
        async (location, error) => {
          if (error) {
            console.error("Background geolocation error:", error);
            return;
          }
          if (!location || location.latitude === undefined || location.longitude === undefined) return;
          
          const now = Date.now();
          if (now - lastSentTime.current < 60_000) {
            return; // Only send/queue updates once every 1 minute
          }
          lastSentTime.current = now;
          
          const battery = await getBatteryReading();
          const recordedAt = new Date().toISOString();
          const telemetry: GpsTelemetry = {
            employeeId: profile.employeeId,
            eventId: `gps-${profile.employeeId}-${recordedAt}`,
            campaign: profile.campaign,
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            speedKmh: location.speed == null ? undefined : Math.max(0, location.speed * 3.6),
            heading: location.bearing == null ? undefined : location.bearing,
            ...battery,
            recordedAt
          };
          await sendOrQueueGps(telemetry);
        }
      ).then((id) => {
        bgWatcherId.current = id;
      }).catch((err) => {
        console.error("Background watcher activation failed, falling back to interval", err);
        gpsTimer.current = window.setInterval(captureGps, 60_000);
      });
    } else {
      gpsTimer.current = window.setInterval(captureGps, 60_000);
    }

    return () => {
      if (gpsTimer.current !== null) window.clearInterval(gpsTimer.current);
      gpsTimer.current = null;
      if (bgWatcherId.current !== null) {
        BackgroundGeolocation.removeWatcher({ id: bgWatcherId.current });
        bgWatcherId.current = null;
      }
      window.removeEventListener('online', syncQueue);
    };
  }, [attendance.isCheckedIn, profile.employeeId]);

  const navigateTo = (newScreen: ScreenType) => {
    setScreenHistory((prev) => [...prev, newScreen]);
    setCurrentScreen(newScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (screenHistory.length > 1) {
      const updatedHistory = [...screenHistory];
      updatedHistory.pop(); // Remove current screen
      const previousScreen = updatedHistory[updatedHistory.length - 1];
      setScreenHistory(updatedHistory);
      setCurrentScreen(previousScreen);
    } else {
      if (currentScreen === 'dashboard') {
        setCurrentScreen('login');
      } else {
        setCurrentScreen('dashboard');
      }
    }
  };

  const handleLogin = async (employeeId: string, password?: string) => {
    const data = await mobileApi.login(employeeId, password || '');
    setProfile(data.profile);
    setTasks(data.tasks);
    setSelectedTask(data.tasks[0] || null);
    setAttendance(data.attendance);
    navigateTo('dashboard');
  };

  const handleLogout = () => {
    setScreenHistory(['login']);
    setCurrentScreen('login');
  };

  const handleConfirmCheckIn = async (checkInTime: string) => {
    const [freshPosition, battery] = await Promise.all([getCurrentPosition(), getBatteryReading()]);
    const storedLatitude = Number(attendance.coordinates.lat);
    const storedLongitude = Number(attendance.coordinates.lng);
    const position = freshPosition.latitude !== undefined && freshPosition.longitude !== undefined
      ? freshPosition
      : !Number.isNaN(storedLatitude) && !Number.isNaN(storedLongitude)
        ? { latitude: storedLatitude, longitude: storedLongitude }
        : freshPosition;
    const recordedAt = new Date().toISOString();
    const result = await mobileApi.checkIn({ employeeId: profile.employeeId, ...position, ...battery, recordedAt });
    if (position.latitude !== undefined && position.longitude !== undefined) {
      await sendOrQueueGps({
        employeeId: profile.employeeId,
        eventId: `gps-${profile.employeeId}-${recordedAt}`,
        campaign: profile.campaign,
        latitude: position.latitude,
        longitude: position.longitude,
        accuracy: position.accuracy,
        speedKmh: position.speedKmh,
        heading: position.heading,
        ...battery,
        recordedAt,
      });
    }
    setAttendance((prev) => ({ ...prev, ...result, isCheckedIn: true, checkInTime }));
  };

  const handleConfirmCheckout = async () => {
    if (gpsTimer.current !== null) window.clearInterval(gpsTimer.current);
    gpsTimer.current = null;
    const [position, battery] = await Promise.all([getCurrentPosition(), getBatteryReading()]);
    const result = await mobileApi.checkOut({ employeeId: profile.employeeId, ...position, ...battery, recordedAt: new Date().toISOString() });
    setAttendance((prev) => ({ ...prev, ...result, isCheckedIn: false }));
  };

  const handleUpdateTask = async (updatedTask: TaskItem) => {
    const savedTask = await mobileApi.updateTask(updatedTask.id, updatedTask);
    setTasks((prev) =>
      prev.map((t) => (t.id === savedTask.id ? savedTask : t))
    );
    setSelectedTask(savedTask);
  };

  const handleTaskCompleted = async (taskId: string) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const savedTask = await mobileApi.updateTask(taskId, { ...task, status: 'completed', completedAt: new Date().toISOString(), amountCollected: task.amountDue });
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? savedTask : t
      )
    );
    setProfile((prev) => ({
      ...prev,
      completedTasksToday: prev.completedTasksToday + 1,
    }));
  };

  const handleSavePending = async (taskId: string, reason: string, comment: string) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const savedTask = await mobileApi.updateTask(taskId, { ...task, status: 'pending', pendingReason: reason, pendingComment: comment });
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? savedTask : t
      )
    );
  };

  // Header Title Resolver
  const getHeaderTitle = (): string => {
    switch (currentScreen) {
      case 'dashboard':
        return 'Field Agent';
      case 'attendance_checkin':
        return 'Field Agent';
      case 'tasks':
        return 'Field Agent';
      case 'task_details':
        return 'Field Agent';
      case 'complete_task':
        return 'Field Agent';
      case 'mark_pending':
        return 'Field Agent';
      case 'checkout':
        return 'Field Agent';
      case 'profile':
        return 'Agent Profile';
      default:
        return 'Field Agent';
    }
  };

  const showHeaderStatusBar = currentScreen === 'dashboard';

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c] flex flex-col font-roboto antialiased selection:bg-[#cfe6f2] selection:text-[#000666]">
      {/* Quick Screen Switcher (Floats on top right for instant direct access to all 8 screens) */}
      {currentScreen !== 'login' && (
        <ScreenSwitcher
          currentScreen={currentScreen}
          onSelectScreen={(screen) => navigateTo(screen)}
        />
      )}

      {/* Top Application Bar */}
      <Header
        currentScreen={currentScreen}
        title={getHeaderTitle()}
        onBack={handleBack}
        showBack={currentScreen !== 'login' && currentScreen !== 'dashboard'}
        showLocation={currentScreen !== 'login' && currentScreen !== 'mark_pending'}
        onLocationClick={() => navigateTo('attendance_checkin')}
        showStatusBar={showHeaderStatusBar}
        gpsActive={profile.gpsActive}
        lastSync={profile.lastSyncTime}
        pendingQueueCount={pendingQueueCount}
      />

      {/* Active Screen View */}
      <div className="flex-1">
        {currentScreen === 'login' && (
          <LoginScreen onLogin={handleLogin} />
        )}

        {currentScreen === 'dashboard' && (
          <DashboardScreen
            attendance={attendance}
            tasks={tasks}
            distanceCoveredKm={profile.distanceCoveredKm}
            onNavigate={navigateTo}
            onSelectTask={(task) => setSelectedTask(task)}
          />
        )}

        {currentScreen === 'attendance_checkin' && (
          <AttendanceCheckInScreen
            attendance={attendance}
            onConfirmCheckIn={handleConfirmCheckIn}
            onNavigate={navigateTo}
          />
        )}

        {currentScreen === 'tasks' && (
          <TasksScreen
            tasks={tasks}
            onSelectTask={(task) => setSelectedTask(task)}
            onNavigate={navigateTo}
          />
        )}

        {currentScreen === 'task_details' && selectedTask && (
          <TaskDetailsScreen
            task={selectedTask}
            onNavigate={navigateTo}
            onUpdateTask={handleUpdateTask}
            onSelectForCompletion={(task) => setSelectedTask(task)}
          />
        )}

        {currentScreen === 'complete_task' && selectedTask && (
          <CompleteTaskScreen
            task={selectedTask}
            onNavigate={navigateTo}
            onTaskCompleted={handleTaskCompleted}
          />
        )}

        {currentScreen === 'mark_pending' && selectedTask && (
          <MarkPendingScreen
            task={selectedTask}
            onNavigate={navigateTo}
            onSavePending={handleSavePending}
          />
        )}

        {currentScreen === 'checkout' && (
          <CheckoutScreen
            attendance={attendance}
            totalTasks={24}
            completedTasks={22}
            pendingTasks={2}
            distanceKm={14.2}
            onNavigate={navigateTo}
            onConfirmCheckout={handleConfirmCheckout}
          />
        )}

        {currentScreen === 'profile' && (
          <ProfileScreen
            profile={profile}
            onNavigate={navigateTo}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* Global Bottom Navigation Bar */}
      <BottomNavBar
        currentScreen={currentScreen}
        onNavigate={navigateTo}
        unreadTasksCount={tasks.filter((t) => t.status === 'new').length}
      />
    </div>
  );
}
