import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { User, Task, OperationalLog } from '../types';
import { formatLocalDateTime } from '../utils/dateTime';

interface LiveDashboardViewProps {
  users: User[];
  tasks: Task[];
  logs: OperationalLog[];
  searchQuery: string;
}

export const LiveDashboardView: React.FC<LiveDashboardViewProps> = ({
  users,
  tasks,
  logs,
  searchQuery
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup>(L.layerGroup());
  const [isTelemetryOpen, setIsTelemetryOpen] = useState(true);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(5);
  const [isAutoRefreshPaused, setIsAutoRefreshPaused] = useState(false);
  const [activeDialog, setActiveDialog] = useState<'message' | 'call' | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [messageSuccess, setMessageSuccess] = useState(false);

  const visibleUsers = users.filter((user) =>
    `${user.name} ${user.employeeId}`.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const selectedAgent = users.find((user) => user.id === selectedAgentId) || visibleUsers[0] || users[0];
  const activeUsers = users.filter((user) => user.isActive);
  const locatedUsers = users.filter((user) => user.isActive && user.lat !== undefined && user.lng !== undefined);
  const latestLog = selectedAgent
    ? logs
      .filter((log) => log.userId === selectedAgent.employeeId)
      .sort((left, right) => new Date(right.recordedAt || right.dateTime).getTime() - new Date(left.recordedAt || left.dateTime).getTime())[0]
    : undefined;
  const selectedTasks = selectedAgent?.isActive
    ? tasks.filter((task) => task.assignedUser === selectedAgent.name || task.assignedUser === selectedAgent.employeeId)
    : [];
  const startedTasks = selectedTasks.filter((task) => task.status === 'In Progress');
  const currentTask = startedTasks.find((task) => task.id === selectedTaskId) || startedTasks[0];

  useEffect(() => {
    if (!selectedAgent && users.length > 0) setSelectedAgentId(users[0].id);
    if (selectedAgent && selectedAgent.id !== selectedAgentId) setSelectedAgentId(selectedAgent.id);
  }, [selectedAgent, selectedAgentId, users]);

  useEffect(() => {
    if (!startedTasks.some((task) => task.id === selectedTaskId)) setSelectedTaskId(startedTasks[0]?.id || '');
  }, [selectedTaskId, startedTasks]);

  // Live simulation timer
  useEffect(() => {
    if (isAutoRefreshPaused) return;
    const interval = setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isAutoRefreshPaused]);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return;
    const map = L.map(mapElementRef.current, { zoomControl: false }).setView([41.8781, -87.6298], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    layersRef.current.addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedAgent) return;
    layersRef.current.clearLayers();
    locatedUsers.forEach((user) => {
      const isSelected = user.id === selectedAgent.id;
      const color = user.statusType === 'Overspeed' ? '#ba1a1a' : user.isActive ? '#009668' : '#eab308';
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${isSelected ? '#ffffff' : color};border:3px solid ${color};color:${isSelected ? color : '#ffffff'};width:${isSelected ? 38 : 28}px;height:${isSelected ? 38 : 28}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;box-shadow:0 2px 8px rgba(0,0,0,.35)">${user.avatarInitials.slice(0, 2)}</div>`,
        iconSize: [isSelected ? 38 : 28, isSelected ? 38 : 28],
        iconAnchor: [isSelected ? 19 : 14, isSelected ? 19 : 14],
      });
      L.marker([user.lat!, user.lng!], { icon })
        .bindPopup(`<strong>${user.name}</strong><br>User ID: ${user.employeeId}<br>${user.lastLocation}`)
        .on('click', () => {
          setSelectedAgentId(user.id);
          setIsTelemetryOpen(true);
        })
        .addTo(layersRef.current);
    });
    tasks.forEach((task) => {
      L.circleMarker([task.coordinates.lat, task.coordinates.lng], {
        radius: 5,
        color: '#ffffff',
        weight: 2,
        fillColor: '#565e74',
        fillOpacity: 1,
      }).bindPopup(`<strong>${task.id}</strong><br>${task.name}<br>${task.status}`).addTo(layersRef.current);
    });
  }, [locatedUsers, selectedAgent, tasks]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedAgent?.isActive || selectedAgent.lat === undefined || selectedAgent.lng === undefined) return;
    map.setView([selectedAgent.lat, selectedAgent.lng], 15, { animate: true });
  }, [selectedAgentId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setMessageSuccess(true);
    setTimeout(() => {
      setMessageSuccess(false);
      setActiveDialog(null);
      setMessageInput('');
    }, 1500);
  };

  if (!selectedAgent) {
    return <div className="relative -m-6 h-[calc(100vh-64px)] flex items-center justify-center bg-[#d8dadc] text-sm text-[#45464d]">No users available for live tracking.</div>;
  }

  return (
    <div className="relative -m-6 h-[calc(100vh-64px)] overflow-hidden flex flex-col bg-[#d8dadc]">
      {/* Top Floating Control Ribbon */}
      <div className="absolute top-4 left-6 z-30 flex items-center gap-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[#c6c6cd] shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-[17px] font-extrabold text-[#191c1e]">Live Fleet Operations</span>
          <span className="text-[12px] font-bold text-[#45464d]">Total {users.length}</span>
          <span className="text-[12px] font-bold text-[#009668]">Active {activeUsers.length}</span>
          <select
            value={selectedAgent.id}
            onChange={(event) => {
              setSelectedAgentId(event.target.value);
              setIsTelemetryOpen(true);
            }}
            className="max-w-[190px] border border-[#c6c6cd] rounded-lg px-2 py-1 text-[12px] font-semibold text-[#191c1e] bg-white"
            aria-label="Select user"
          >
            {visibleUsers.map((user) => <option key={user.id} value={user.id}>{user.name} ({user.employeeId})</option>)}
          </select>
          <div
            onClick={() => setIsAutoRefreshPaused(!isAutoRefreshPaused)}
            className="flex items-center gap-2 bg-[#6ffbbe]/20 px-3 py-1 rounded-full border border-[#6ffbbe]/40 cursor-pointer hover:bg-[#6ffbbe]/30 transition-colors"
            title="Click to pause/resume real-time polling"
          >
            <div className={`w-2 h-2 rounded-full ${isAutoRefreshPaused ? 'bg-amber-500' : 'bg-[#009668] pulse-dot'}`}></div>
            <span className="text-[11px] font-bold text-[#002113]">
              {isAutoRefreshPaused ? 'Paused' : `Auto-refreshing (${secondsUntilRefresh}s)`}
            </span>
          </div>
        </div>
      </div>

      {/* Live Leaflet map */}
      <div ref={mapElementRef} className="flex-1 relative z-0 w-full h-full bg-[#d8dadc]" aria-label="Live user location map" />

      {/* Floating Sidebar Overlay (Right) - Detailed Telemetry Panel */}
      {isTelemetryOpen && (
        <div className="absolute top-4 bottom-4 right-4 w-[360px] bg-white/98 backdrop-blur-md border border-[#c6c6cd] rounded-xl shadow-2xl flex flex-col z-30 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200">
          {/* Header */}
          <div className="p-5 border-b border-[#e0e3e5] flex items-center justify-between bg-[#f7f9fb]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border-2 border-[#4edea3] shadow-sm font-bold text-[#191c1e]">
                {selectedAgent.avatarInitials || 'JA'}
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-[#191c1e]">{selectedAgent.name}</h2>
                <p className="text-[11px] font-data-mono text-[#45464d]">User ID: {selectedAgent.employeeId}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={`w-2 h-2 rounded-full ${selectedAgent.isActive ? 'bg-[#009668] pulse-dot' : 'bg-[#8a8d95]'}`}></div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${selectedAgent.isActive ? 'text-[#009668]' : 'text-[#6b6f78]'}`}>
                    {selectedAgent.statusType} • {selectedAgent.role}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsTelemetryOpen(false)}
              className="text-[#45464d] hover:bg-gray-200 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Telemetry Content */}
          <div className="flex-1 overflow-y-auto space-y-4 p-5">
            {/* Speed & Battery Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Speed */}
              <div className="bg-white border border-[#c6c6cd]/70 rounded-xl p-4 flex flex-col items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-[#45464d] mb-1">speed</span>
                <span className="text-[32px] font-bold text-[#191c1e] font-data-mono">
                  {selectedAgent.isActive ? (selectedAgent.speedKmh ?? 0) : '--'}
                </span>
                <span className="text-[11px] font-bold text-[#45464d] tracking-wider uppercase mt-0.5">
                  KM/H
                </span>
              </div>
              {/* Battery */}
              <div className="bg-white border border-[#c6c6cd]/70 rounded-xl p-4 flex flex-col items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-[#009668] mb-1">battery_charging_80</span>
                <span className="text-[32px] font-bold text-[#191c1e] font-data-mono">
                  {selectedAgent.isActive && selectedAgent.batteryPercent !== undefined ? selectedAgent.batteryPercent : '--'}
                </span>
                <span className="text-[11px] font-bold text-[#45464d] tracking-wider uppercase mt-0.5">
                  PERCENT (%)
                </span>
                {selectedAgent.isActive && selectedAgent.batterySource === 'desktop-test' && (
                  <span className="text-[10px] font-semibold text-amber-600 mt-1">Desktop test value</span>
                )}
              </div>
            </div>

            {/* Current Location */}
            <div className="bg-[#f2f4f6] rounded-xl p-3.5 border border-[#e0e3e5]">
              <div className="flex items-center gap-2 mb-1.5 text-[#45464d]">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                <span className="text-[11px] font-bold uppercase tracking-wider">Current Location</span>
              </div>
              <p className="font-data-mono text-[13px] font-semibold text-[#191c1e]">
                {selectedAgent.lat !== undefined ? `${selectedAgent.lat.toFixed(4)}°` : 'Unavailable'}, {selectedAgent.lng !== undefined ? `${selectedAgent.lng.toFixed(4)}°` : 'Unavailable'}
              </p>
              <p className="text-[12.5px] text-[#45464d] mt-0.5">
                {selectedAgent.isActive ? (selectedAgent.lastLocation || 'Location unavailable') : 'Not checked in'}
              </p>
            </div>

            {/* Current Task */}
            <div className="bg-[#f2f4f6] rounded-xl p-3.5 border-l-4 border-[#2170e4] border-y border-r border-[#e0e3e5]">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 text-[#0058be]">
                  <span className="material-symbols-outlined text-[16px]">assignment</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider">Current Task</span>
                </div>
                <span className={`text-[10px] font-data-mono font-bold px-2 py-0.5 rounded ${
                  currentTask?.status === 'In Progress'
                    ? 'bg-[#2170e4] text-white'
                    : currentTask?.status === 'Completed'
                      ? 'bg-[#dcfce7] text-[#15803d]'
                      : 'bg-[#fef3c7] text-[#b45309]'
                }`}>
                  {currentTask?.status || 'NO TASK'}
                </span>
              </div>
              <select
                value={currentTask?.id || ''}
                onChange={(event) => setSelectedTaskId(event.target.value)}
                disabled={selectedTasks.length === 0}
                className="w-full mb-2 border border-[#c6c6cd] rounded-lg px-2 py-1.5 text-[12px] bg-white font-semibold"
                aria-label="Select assigned task"
              >
                {startedTasks.length === 0 && <option value="">No task started</option>}
                {startedTasks.map((task) => <option key={task.id} value={task.id}>{task.id} - {task.name}</option>)}
              </select>
              <p className="font-data-mono text-[13px] font-bold text-[#191c1e]">
                {selectedAgent.isActive ? (currentTask?.name || 'No task started') : 'Check in to view tasks'}
              </p>
              <p className="text-[12px] text-[#45464d] mt-0.5">
                <span className="font-medium text-gray-700">Customer:</span>{' '}
                {selectedAgent.isActive ? (currentTask?.customer || 'No active task') : 'No active assignment'}
              </p>
            </div>

            {/* Timestamps */}
            <div className="bg-[#f2f4f6] rounded-xl p-3.5 border border-[#e0e3e5]">
              <div className="flex items-center gap-2 mb-1.5 text-[#45464d]">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                <span className="text-[11px] font-bold uppercase tracking-wider">System Status</span>
              </div>
              <div className="space-y-1 font-data-mono text-[12px] text-[#191c1e]">
                <p>
                  Last GPS Update:{' '}
                  <span className="text-[#009668] font-bold">{selectedAgent.isActive ? formatLocalDateTime(selectedAgent.lastGpsUpdate || latestLog?.recordedAt) : 'Not checked in'}</span>
                </p>
                <p>
                  GPS Strength: <span className="font-bold">{selectedAgent.isActive ? (latestLog?.signalStrength || 'Unavailable') : 'Unavailable'}</span>
                </p>
                <p>
                  Started Tasks: <span>{startedTasks.length}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 border-t border-[#e0e3e5] bg-white mt-auto flex gap-3">
            <button
              onClick={() => setActiveDialog('message')}
              className="flex-1 bg-[#131b2e] text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-[#2170e4] transition-colors flex items-center justify-center gap-2 text-[13.5px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span> Message
            </button>
            <button
              onClick={() => setActiveDialog('call')}
              className="flex-1 border border-[#c6c6cd] text-[#191c1e] font-semibold py-2.5 px-4 rounded-lg hover:bg-[#f2f4f6] transition-colors flex items-center justify-center gap-2 text-[13.5px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">call</span> Call
            </button>
          </div>
        </div>
      )}

      {/* Floating Map Controls (Bottom Left) */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-2 z-[1000] pointer-events-auto">
        {/* Center Button */}
        <button
          onClick={() => selectedAgent.lat !== undefined && selectedAgent.lng !== undefined && mapRef.current?.setView([selectedAgent.lat, selectedAgent.lng], 15)}
          className="w-11 h-11 bg-white rounded-xl shadow-md border border-[#c6c6cd] flex items-center justify-center text-[#191c1e] hover:bg-[#f2f4f6] transition-colors focus:outline-none group relative cursor-pointer"
        >
          <span className="material-symbols-outlined text-[21px]">my_location</span>
          <div className="absolute left-full ml-2 px-2 py-1 bg-[#131b2e] text-white text-[11px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity shadow-lg">
            Center on Agent
          </div>
        </button>

        {/* Zoom Controls */}
        <div className="bg-white rounded-xl shadow-md border border-[#c6c6cd] flex flex-col overflow-hidden">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            className="w-11 h-11 flex items-center justify-center text-[#191c1e] hover:bg-[#f2f4f6] transition-colors border-b border-[#e0e3e5] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            className="w-11 h-11 flex items-center justify-center text-[#191c1e] hover:bg-[#f2f4f6] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">remove</span>
          </button>
        </div>

        {/* Legend */}
        <div className="mt-2 bg-white/95 backdrop-blur-sm p-3.5 rounded-xl border border-[#c6c6cd] shadow-md w-48">
          <p className="text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-2">
            AGENT STATUS
          </p>
          <div className="flex flex-col gap-1.5 text-[12px]">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#4edea3] border border-white"></div>
              <span>Active</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#eab308] border border-white"></div>
              <span>GPS Delayed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ffdad6] border border-white"></div>
              <span>Offline</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#0058be] border border-white"></div>
              <span>Visiting</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ba1a1a] border border-white flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-[7px]">speed</span>
              </div>
              <span>Overspeed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Message Modal */}
      {activeDialog === 'message' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 max-w-md w-full p-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-base">Direct Radio Dispatch → {selectedAgent.name}</h3>
              <button onClick={() => setActiveDialog(null)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>
            {messageSuccess ? (
              <div className="py-6 text-center text-[#009668] font-bold">
                ✓ Message transmitted to agent device telemetry!
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Dispatch Note</label>
                  <textarea
                    rows={3}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Enter dispatch instruction or rerouting alert..."
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#2170e4] outline-none"
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveDialog(null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-sm font-semibold hover:bg-[#0058be]"
                  >
                    Transmit Dispatch
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Direct Call Modal */}
      {activeDialog === 'call' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 max-w-sm w-full p-6 text-center animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-[#d8e2ff] text-[#0058be] flex items-center justify-center mx-auto mb-4 animate-pulse">
              <span className="material-symbols-outlined text-3xl">phone_in_talk</span>
            </div>
            <h3 className="font-bold text-gray-900 text-lg">Connecting Radio Call</h3>
            <p className="text-sm text-gray-600 mt-1">{selectedAgent.name} ({selectedAgent.employeeId})</p>
            <p className="text-xs text-[#009668] font-data-mono mt-2 font-semibold">Encrypted Secure Line: ACTIVE</p>
            <button
              onClick={() => setActiveDialog(null)}
              className="mt-6 px-6 py-2.5 bg-[#ba1a1a] text-white rounded-lg text-sm font-bold hover:bg-red-700 w-full"
            >
              End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
