import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { User, Task, OperationalLog } from '../types';

interface LiveTrackingViewProps {
  users: User[];
  tasks: Task[];
  logs: OperationalLog[];
}

export const LiveTrackingView: React.FC<LiveTrackingViewProps> = ({ users, tasks, logs }) => {
  const [selectedAgent, setSelectedAgent] = useState('');
  const currentDate = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(currentDate);
  const [endDate, setEndDate] = useState(currentDate);
  const [isFilterApplied, setIsFilterApplied] = useState(false);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup>(L.layerGroup());
  const isValidCoordinate = (latitude?: number, longitude?: number) => (
    latitude !== undefined && longitude !== undefined
    && Number.isFinite(latitude) && Number.isFinite(longitude)
    && !(latitude === 0 && longitude === 0)
    && latitude >= -90 && latitude <= 90
    && longitude >= -180 && longitude <= 180
  );
  const locatedUsers = users.filter((user) => isValidCoordinate(user.lat, user.lng));
  const activeUsers = users.filter((user) => user.isActive);
  const newTasks = tasks.filter((task) => task.status === 'New');
  const pendingTasks = tasks.filter((task) => task.status === 'Pending');
  const completedTasks = tasks.filter((task) => task.status === 'Completed');
  const reassignedTasks = tasks.filter((task) => task.status === 'Reassigned');
  const overspeedUsers = users.filter((user) => user.statusType === 'Overspeed');
  const selectedLogs = logs
    .filter((log) => log.userId === users.find((user) => user.name === selectedAgent)?.employeeId)
    .filter((log) => {
      const logDate = (log.recordedAt || log.dateTime || '').slice(0, 10);
      return logDate >= startDate && logDate <= endDate;
    })
    .filter((log) => isValidCoordinate(log.latitude, log.longitude))
    .sort((left, right) => new Date(left.recordedAt || left.dateTime).getTime() - new Date(right.recordedAt || right.dateTime).getTime());
  const routePoints = selectedLogs.map((log) => [log.latitude!, log.longitude!] as L.LatLngExpression);
  const distanceBetween = (first: [number, number], second: [number, number]) => {
    const earthRadiusKm = 6371;
    const latitudeDelta = (second[0] - first[0]) * Math.PI / 180;
    const longitudeDelta = (second[1] - first[1]) * Math.PI / 180;
    const a = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(first[0] * Math.PI / 180) * Math.cos(second[0] * Math.PI / 180) * Math.sin(longitudeDelta / 2) ** 2;
    return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  const bearingBetween = (first: [number, number], second: [number, number]) => {
    const firstLatitude = first[0] * Math.PI / 180;
    const secondLatitude = second[0] * Math.PI / 180;
    const longitudeDelta = (second[1] - first[1]) * Math.PI / 180;
    const y = Math.sin(longitudeDelta) * Math.cos(secondLatitude);
    const x = Math.cos(firstLatitude) * Math.sin(secondLatitude)
      - Math.sin(firstLatitude) * Math.cos(secondLatitude) * Math.cos(longitudeDelta);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };
  const coveredDistanceKm = selectedLogs.slice(1).reduce((total, log, index) => total + distanceBetween(
    [selectedLogs[index].latitude!, selectedLogs[index].longitude!],
    [log.latitude!, log.longitude!],
  ), 0);
  const startPoint = selectedLogs[0];
  const currentPoint = selectedLogs[selectedLogs.length - 1];

  useEffect(() => {
    const selectedUser = users.find((user) => user.name === selectedAgent);
    if (!selectedUser) {
      setSelectedAgent(users[0]?.name || '');
    }
  }, [selectedAgent, users]);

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
    if (!map) return;

    layersRef.current.clearLayers();
    const selectedUser = locatedUsers.find((user) => user.name === selectedAgent);
    if (routePoints.length > 1) {
      L.polyline(routePoints, { color: '#0058be', weight: 5, opacity: 0.9 }).addTo(layersRef.current);
      L.marker(routePoints[0], {
        icon: L.divIcon({
          className: '',
          html: '<div style="background:#009668;color:#fff;border:3px solid #fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.35)">START</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).bindTooltip("Today's start").addTo(layersRef.current);
      const previousPoint = routePoints[routePoints.length - 2] as [number, number];
      const endPoint = routePoints[routePoints.length - 1];
      L.marker(endPoint, {
        icon: L.divIcon({
          className: '',
          html: '<div style="background:#ba1a1a;color:#fff;border:3px solid #fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.35)">END</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).bindTooltip(selectedLogs[selectedLogs.length - 1].status === 'Sign-off' ? 'Signed-out endpoint' : 'Current position').addTo(layersRef.current);
      selectedLogs.slice(1).forEach((log, index) => {
        const previous = [selectedLogs[index].latitude!, selectedLogs[index].longitude!] as [number, number];
        const current = [log.latitude!, log.longitude!] as [number, number];
        const segmentDirection = bearingBetween(previous, current);
        const segmentMidpoint: L.LatLngExpression = [
          (previous[0] + current[0]) / 2,
          (previous[1] + current[1]) / 2,
        ];
        L.marker(segmentMidpoint, {
          icon: L.divIcon({
            className: '',
            html: `<div style="width:0;height:0;border-top:8px solid transparent;border-bottom:8px solid transparent;border-left:14px solid #0058be;transform:rotate(${segmentDirection - 90}deg);filter:drop-shadow(0 1px 1px #fff)"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        }).bindTooltip(`Travel direction ${Math.round(segmentDirection)} degrees`).addTo(layersRef.current);
      });
    }

    locatedUsers.forEach((user) => {
      const isOverspeed = user.statusType === 'Overspeed';
      const isSelected = user.name === selectedAgent;
      const color = isOverspeed ? '#ba1a1a' : '#0058be';
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${isSelected ? '#ffffff' : color};border:2px solid ${color};color:${isSelected ? color : '#ffffff'};width:${isSelected ? 34 : 24}px;height:${isSelected ? 34 : 24}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;box-shadow:0 2px 6px rgba(0,0,0,.3)">${user.avatarInitials.slice(0, 2)}</div>`,
        iconSize: [isSelected ? 34 : 24, isSelected ? 34 : 24],
        iconAnchor: [isSelected ? 17 : 12, isSelected ? 17 : 12],
      });

      L.marker([user.lat!, user.lng!], { icon })
        .bindPopup(`<strong>${user.name}</strong><br>${user.statusType} &middot; ${user.lastLocation}`)
        .addTo(layersRef.current);
    });

    tasks.forEach((task) => {
      if (!task.coordinates) return;
      L.circleMarker([task.coordinates.lat, task.coordinates.lng], {
        radius: 5,
        color: '#ffffff',
        weight: 2,
        fillColor: '#565e74',
        fillOpacity: 1,
      }).bindPopup(`<strong>${task.id}</strong><br>${task.name}<br>${task.status}`).addTo(layersRef.current);
    });

    if (selectedUser?.lat !== undefined && selectedUser.lng !== undefined) {
      map.setView([selectedUser.lat, selectedUser.lng], Math.max(map.getZoom(), 12));
    } else if (locatedUsers.length > 0 || routePoints.length > 0) {
      const points = [
        ...locatedUsers.map((user) => [user.lat!, user.lng!] as L.LatLngExpression),
        ...routePoints,
      ];
      map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 12 });
    }
  }, [selectedAgent, tasks, users, logs, startDate, endDate, routePoints]);

  const handleApplyFilters = () => {
    setIsFilterApplied(true);
    setTimeout(() => setIsFilterApplied(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Top Filter Ribbon */}
      <div className="bg-white border border-[#c6c6cd] rounded-xl p-5 card-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          {/* Field Agent */}
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              FIELD AGENT
            </label>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full bg-white border border-[#c6c6cd] rounded-lg px-3 py-2 text-[13.5px] focus:ring-2 focus:ring-[#2170e4] outline-none"
            >
              <option value="">Select agent</option>
              {users.map((user) => (
                <option key={user.id} value={user.name}>{user.name} ({user.employeeId})</option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              DATE RANGE
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white border border-[#c6c6cd] rounded-lg px-2.5 py-1.5 text-[12.5px] focus:ring-2 focus:ring-[#2170e4] outline-none font-data-mono"
              />
              <span className="text-gray-400">-</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white border border-[#c6c6cd] rounded-lg px-2.5 py-1.5 text-[12.5px] focus:ring-2 focus:ring-[#2170e4] outline-none font-data-mono"
              />
            </div>
          </div>

          {/* Apply Button */}
          <div className="lg:col-span-2">
            <button
              onClick={handleApplyFilters}
              className="w-full bg-[#0058be] hover:bg-[#2170e4] text-white font-semibold py-2 px-4 rounded-lg text-[13.5px] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              {isFilterApplied ? 'Applied!' : 'Apply Filters'}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Counter Ribbon (11 metric boxes) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5 text-center">
        {/* Total Users */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Total Users</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{users.length}</p>
        </div>

        {/* Active Now */}
        <div className="bg-white border border-[#4edea3] rounded-xl p-3 card-shadow ring-1 ring-[#4edea3]/50">
          <p className="text-[10px] font-semibold text-[#009668] uppercase">Active Now</p>
          <div className="flex items-baseline justify-center gap-1 mt-1">
            <span className="text-[20px] font-bold text-[#191c1e] font-data-mono">{activeUsers.length}</span>
          </div>
        </div>

        {/* Total Tasks */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Total Tasks</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{tasks.length}</p>
        </div>

        {/* New Tasks */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">New Tasks</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{newTasks.length}</p>
        </div>

        {/* Pending */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Pending</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{pendingTasks.length}</p>
        </div>

        {/* Completed */}
        <div className="bg-white border border-[#4edea3] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Completed</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{completedTasks.length}</p>
        </div>

        {/* Reassigned */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Reassigned</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{reassignedTasks.length}</p>
        </div>

        {/* Total Distance */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase">Total Dist.</p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">
            {Math.round(users.reduce((total, user) => total + (user.speedKmh || 0), 0))} <span className="text-[10px] text-gray-500">km</span>
          </p>
        </div>

        {/* Online */}
        <div className="bg-white border border-[#c6c6cd] rounded-xl p-3 card-shadow">
          <p className="text-[10px] font-semibold text-[#45464d] uppercase flex items-center justify-center gap-1">
            Online <span className="w-1.5 h-1.5 rounded-full bg-[#009668]"></span>
          </p>
          <p className="text-[20px] font-bold text-[#191c1e] font-data-mono mt-1">{locatedUsers.length}</p>
        </div>

        {/* GPS Unreachable */}
        <div className="bg-white border border-[#ffdad6] rounded-xl p-3 card-shadow ring-1 ring-[#ba1a1a]/30">
          <p className="text-[10px] font-bold text-[#ba1a1a] uppercase leading-tight">GPS Unreachable</p>
          <p className="text-[20px] font-bold text-[#ba1a1a] font-data-mono mt-1">{users.length - locatedUsers.length}</p>
        </div>

        {/* Overspeed Events */}
        <div className="bg-white border border-[#ffdad6] rounded-xl p-3 card-shadow ring-1 ring-[#ba1a1a]/30">
          <p className="text-[10px] font-bold text-[#ba1a1a] uppercase leading-tight">Overspeed Events</p>
          <p className="text-[20px] font-bold text-[#ba1a1a] font-data-mono mt-1">{overspeedUsers.length}</p>
        </div>
      </div>

      {/* Main Map & Live Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Container */}
        <div className="lg:col-span-8 bg-white border border-[#c6c6cd] rounded-xl shadow-sm overflow-hidden flex flex-col h-[560px] relative">
          <div ref={mapElementRef} className="w-full h-full relative z-0" aria-label="Live field agent tracking map" />
          <div className="absolute inset-0 pointer-events-none z-10">

            {/* Map Controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
              <button
                onClick={() => mapRef.current?.fitBounds(mapRef.current.getBounds())}
                className="w-9 h-9 bg-white rounded-lg shadow border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-50"
              >
                <span className="material-symbols-outlined text-[18px]">layers</span>
              </button>
              <button
                onClick={() => mapRef.current?.setView([41.8781, -87.6298], 12)}
                className="w-9 h-9 bg-white rounded-lg shadow border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-50"
              >
                <span className="material-symbols-outlined text-[18px]">my_location</span>
              </button>
              <div className="bg-white rounded-lg shadow border border-gray-300 flex flex-col overflow-hidden">
                <button
                  onClick={() => mapRef.current?.zoomIn()}
                  className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-50 border-b border-gray-200"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
                <button
                  onClick={() => mapRef.current?.zoomOut()}
                  className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
              </div>
            </div>

            {/* Map Legend Overlay */}
            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm p-3 rounded-lg border border-gray-300 shadow-md z-30 text-[12px] space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#0058be]"></div>
                <span className="text-gray-800 font-medium">Live Location</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#ba1a1a]"></div>
                <span className="text-gray-800 font-medium">Overspeed Event</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-[#0058be]"></div>
                <span className="text-gray-800 font-medium">Travelled Route</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Panels */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
          {/* Active Agent Banner */}
          <div className="bg-white border border-[#c6c6cd] rounded-xl p-4 card-shadow flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                alt="Agent Portrait"
                className="w-11 h-11 rounded-full object-cover border border-gray-300"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuACMTsYQMemDiv3KRsdtbwPcZroOmLTISpldttghBrURUR294QwcQg_rKYGJr9QhmNeMCD4siJdMaZPJ8BPnOUiThr1l-j3NEEhfhJTn2k31551DnjZn4fw5irOK_AHBsnLNRzNAFinZ1182vkhhGqlVhusayweZDAPOIEzcoBzNOdUQ6ngEM50TJKSVP0oNmAZyvLgsZJ5KG6cBkwFZlAV71FcLNJRjh0FfMyLnW05CFpVc6-ZPFH39w"
              />
              <div>
                <h3 className="text-[16px] font-bold text-[#191c1e]">{selectedAgent}</h3>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-[#009668] pulse-dot"></div>
                  <span className="text-[11px] font-bold text-[#009668]">Active Tracking</span>
                </div>
              </div>
            </div>
            <button className="text-gray-400 hover:text-gray-700">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Distance Statistics */}
          <div className="bg-white border border-[#c6c6cd] rounded-xl p-5 card-shadow">
            <div className="flex items-center gap-2 text-[#191c1e] mb-4">
              <span className="material-symbols-outlined text-[#0058be]">route</span>
              <h4 className="text-[16px] font-bold">Distance Statistics</h4>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5]">
                <p className="text-[11px] font-semibold text-gray-500">Total Daily</p>
                <p className="text-[22px] font-bold text-[#191c1e] font-data-mono mt-0.5">
                  {coveredDistanceKm.toFixed(2)} <span className="text-[12px] text-gray-500 font-normal">km</span>
                </p>
              </div>
              <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5]">
                <p className="text-[11px] font-semibold text-gray-500">Per User (Avg)</p>
                <p className="text-[22px] font-bold text-[#191c1e] font-data-mono mt-0.5">
                  {coveredDistanceKm.toFixed(2)} <span className="text-[12px] text-gray-500 font-normal">km</span>
                </p>
              </div>
            </div>

            <div className="bg-[#f2f4f6] p-3.5 rounded-lg border border-[#e0e3e5]">
              <div className="flex justify-between text-[12px] font-semibold text-gray-700 mb-1.5">
                <span>Current Task Distance</span>
                <span className="font-data-mono text-[#0058be]">{coveredDistanceKm.toFixed(2)} km</span>
              </div>
              <div className="w-full bg-[#e0e3e5] rounded-full h-2 overflow-hidden">
                <div className="bg-[#0058be] h-2 rounded-full" style={{ width: `${Math.min(100, coveredDistanceKm > 0 ? 100 : 0)}%` }}></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3 text-[11px] font-data-mono">
              <div className="bg-[#f7f9fb] border border-[#e0e3e5] rounded-lg p-2.5">
                <p className="font-semibold text-gray-500 uppercase">Started</p>
                <p className="text-[#191c1e] mt-1">{startPoint ? `${startPoint.latitude!.toFixed(5)}, ${startPoint.longitude!.toFixed(5)}` : 'No GPS points today'}</p>
              </div>
              <div className="bg-[#f7f9fb] border border-[#e0e3e5] rounded-lg p-2.5">
                <p className="font-semibold text-gray-500 uppercase">Present</p>
                <p className="text-[#191c1e] mt-1">{currentPoint ? `${currentPoint.latitude!.toFixed(5)}, ${currentPoint.longitude!.toFixed(5)}` : 'No GPS points today'}</p>
              </div>
            </div>
          </div>

          {/* Speed Classification */}
          <div className="bg-white border border-[#c6c6cd] rounded-xl p-5 card-shadow">
            <div className="flex items-center gap-2 text-[#191c1e] mb-4">
              <span className="material-symbols-outlined text-[#0058be]">speed</span>
              <h4 className="text-[16px] font-bold">Speed Classification</h4>
            </div>

            <div className="space-y-3">
              {/* < 20 km/h */}
              <div>
                <div className="flex items-center justify-between text-[13px] mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#009668]"></div>
                    <span className="text-gray-700">&lt; 20 km/h (Stationary/Traffic)</span>
                  </div>
                  <span className="font-data-mono font-bold text-gray-900">1,240 <span className="text-[10px] text-gray-500">pts</span></span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#009668] h-1.5 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>

              {/* 20 - 80 km/h */}
              <div>
                <div className="flex items-center justify-between text-[13px] mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#565e74]"></div>
                    <span className="text-gray-700">20 - 80 km/h (Transit)</span>
                  </div>
                  <span className="font-data-mono font-bold text-gray-900">3,850 <span className="text-[10px] text-gray-500">pts</span></span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#565e74] h-1.5 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>

              {/* > 80 km/h */}
              <div>
                <div className="flex items-center justify-between text-[13px] mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ba1a1a]"></div>
                    <span className="text-[#ba1a1a] font-semibold">&gt; 80 km/h (Overspeed)</span>
                  </div>
                  <span className="font-data-mono font-bold text-[#ba1a1a]">42 <span className="text-[10px] text-gray-500">pts</span></span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#ba1a1a] h-1.5 rounded-full" style={{ width: '8%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
