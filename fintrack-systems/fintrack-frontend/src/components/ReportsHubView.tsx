import React, { useState } from 'react';
import { ReportType, TabType } from '../types';

interface ReportsHubViewProps {
  onNavigate: (tab: TabType) => void;
  onOpenReport: (reportType: ReportType) => void;
}

export const ReportsHubView: React.FC<ReportsHubViewProps> = ({ onNavigate, onOpenReport }) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleExportAll = () => {
    const csvContent =
      'Category,Metric,Value,Period\n' +
      'Task Valuation,Total Value Recovered,$1,420,000,This Month\n' +
      'Task Success,Success Rate,87.5%,This Month\n' +
      'Task Counts,Completed Tasks,1240,This Month\n' +
      'Telemetry,GPS Uptime,99.2%,30 Days\n' +
      'Workforce,Active Agents,342,This Month\n' +
      'Workforce,Avg Hours/Week,41.5 hrs,This Month\n' +
      'Sites,Total Sites Visited,8902,This Month\n' +
      'Fleet,Total Distance,12450 km,This Month\n' +
      'Fleet,Avg Trip Distance,42 km,This Month\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `FinTrack_Master_Reports_Hub_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToastMessage('Master executive reporting bundle exported successfully!');
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-[#131b2e] text-white px-4 py-3 rounded-lg shadow-xl flex items-center justify-between text-sm animate-in fade-in slide-in-from-top-2 z-50">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#4edea3] text-lg">check_circle</span>
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-gray-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight">Reports</h2>
          <p className="text-[15px] text-[#45464d] mt-1">
            Operational performance, tracking metrics, and historical logs.
          </p>
        </div>
        <div>
          <button
            onClick={handleExportAll}
            className="px-4 py-2 bg-[#131b2e] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 hover:bg-[#2170e4] transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Export All
          </button>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Card 1: Task Details (Large Banner Card) */}
        <div className="md:col-span-12 lg:col-span-8 bg-white border border-[#c6c6cd]/80 rounded-2xl p-6 card-shadow flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 text-[#0058be] mb-2">
                <span className="material-symbols-outlined text-[20px]">assignment</span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  Task Details Report
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <h3 className="text-[40px] font-extrabold text-[#191c1e] font-data-mono">$1.4M</h3>
                <span className="text-xs font-bold text-[#009668] bg-[#4edea3]/20 px-2.5 py-0.5 rounded-full">
                  +18.4% MoM
                </span>
              </div>
              <p className="text-[13.5px] text-[#45464d] mt-1 max-w-md">
                Total valuation recovered this month across all active collection territories.
              </p>
            </div>

            <button
              onClick={() => onOpenReport('task-details')}
              className="px-4 py-2 bg-[#2170e4] text-white text-xs font-bold rounded-lg hover:bg-[#0058be] transition-colors shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              View Detailed Report →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div>
              <p className="text-[11px] text-gray-500 font-semibold uppercase">Success Rate</p>
              <p className="text-xl font-bold text-gray-900 font-data-mono mt-0.5">87.5%</p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 font-semibold uppercase">Completed Tasks</p>
              <p className="text-xl font-bold text-gray-900 font-data-mono mt-0.5">1,240</p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 font-semibold uppercase">Avg Recovery Time</p>
              <p className="text-xl font-bold text-gray-900 font-data-mono mt-0.5">3.2 hrs</p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 font-semibold uppercase">Active Field Leads</p>
              <p className="text-xl font-bold text-[#0058be] font-data-mono mt-0.5">88</p>
            </div>
          </div>
        </div>

        {/* Card 2: GPS Status */}
        <div
          onClick={() => onOpenReport('gps-status')}
          className="md:col-span-6 lg:col-span-4 bg-white border border-[#c6c6cd]/80 rounded-2xl p-6 card-shadow card-shadow-hover transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-[#45464d] mb-3">
              <span className="material-symbols-outlined text-[20px] text-[#009668]">
                satellite_alt
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider">GPS Status</span>
            </div>
            <h3 className="text-[36px] font-bold text-[#191c1e] font-data-mono">99.2%</h3>
            <p className="text-xs text-gray-500 mt-1">Uptime (30 Days Rolling Period)</p>
          </div>

          <div className="mt-4">
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div className="bg-[#4edea3] h-2 rounded-full" style={{ width: '99.2%' }}></div>
            </div>
            <p className="text-[11px] text-[#009668] font-bold mt-2 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              All satellite telemetry channels operational
            </p>
          </div>
        </div>

        {/* Card 3: Attendance Report */}
        <div
          onClick={() => onOpenReport('attendance')}
          className="md:col-span-6 lg:col-span-4 bg-white border border-[#c6c6cd]/80 rounded-2xl p-6 card-shadow card-shadow-hover transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-[#45464d] mb-3">
              <span className="material-symbols-outlined text-[20px] text-[#2170e4]">
                how_to_reg
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Attendance Report
              </span>
            </div>
            <h3 className="text-[36px] font-bold text-[#191c1e] font-data-mono">342</h3>
            <p className="text-xs text-gray-500 mt-1">Active Field Agents</p>
          </div>
          <div className="mt-4 bg-[#f7f9fb] p-3 rounded-lg border border-gray-200 flex justify-between items-center text-xs">
            <span className="text-gray-600">Avg Hours/Week:</span>
            <span className="font-data-mono font-bold text-gray-900">41.5 hrs</span>
          </div>
        </div>

        {/* Card 4: Location Details */}
        <div
          onClick={() => onOpenReport('location')}
          className="md:col-span-6 lg:col-span-4 bg-white border border-[#c6c6cd]/80 rounded-2xl p-6 card-shadow card-shadow-hover transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-[#45464d] mb-3">
              <span className="material-symbols-outlined text-[20px] text-[#ba1a1a]">place</span>
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Location Details
              </span>
            </div>
            <h3 className="text-[36px] font-bold text-[#191c1e] font-data-mono">8,902</h3>
            <p className="text-xs text-gray-500 mt-1">Recovery Sites Visited</p>
          </div>
          <div className="mt-4 bg-[#f7f9fb] p-3 rounded-lg border border-gray-200 flex justify-between items-center text-xs">
            <span className="text-gray-600">Geofence Accuracy:</span>
            <span className="font-data-mono font-bold text-[#009668]">98.4%</span>
          </div>
        </div>

        {/* Card 5: Trip Summary */}
        <div
          onClick={() => onOpenReport('trip-summary')}
          className="md:col-span-6 lg:col-span-4 bg-white border border-[#c6c6cd]/80 rounded-2xl p-6 card-shadow card-shadow-hover transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-[#45464d] mb-3">
              <span className="material-symbols-outlined text-[20px] text-[#0058be]">route</span>
              <span className="text-[11px] font-bold uppercase tracking-wider">Trip Summary</span>
            </div>
            <h3 className="text-[36px] font-bold text-[#191c1e] font-data-mono">12,450 km</h3>
            <p className="text-xs text-gray-500 mt-1">Total Fleet Mileage</p>
          </div>
          <div className="mt-4 bg-[#f7f9fb] p-3 rounded-lg border border-gray-200 flex justify-between items-center text-xs">
            <span className="text-gray-600">Avg Trip Distance:</span>
            <span className="font-data-mono font-bold text-gray-900">42 km</span>
          </div>
        </div>
      </div>
    </div>
  );
};
