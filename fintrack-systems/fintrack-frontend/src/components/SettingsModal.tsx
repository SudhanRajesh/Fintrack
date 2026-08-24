import React, { useState } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [gpsInterval, setGpsInterval] = useState('5s');
  const [speedThreshold, setSpeedThreshold] = useState(80);
  const [enableAudioAlerts, setEnableAudioAlerts] = useState(true);
  const [enableGeofenceStrict, setEnableGeofenceStrict] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-900">
            <span className="material-symbols-outlined text-[#0058be]">settings</span>
            <h3 className="text-lg font-bold">FinTrack Global Configuration</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            ✕
          </button>
        </div>

        {savedToast ? (
          <div className="py-8 text-center text-[#009668] font-bold">
            ✓ System configurations saved and applied across fleet nodes.
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Telemetry Ping Interval
              </label>
              <select
                value={gpsInterval}
                onChange={(e) => setGpsInterval(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
              >
                <option value="2s">2 seconds (High Precision)</option>
                <option value="5s">5 seconds (Standard Operational)</option>
                <option value="15s">15 seconds (Battery Conservation)</option>
                <option value="30s">30 seconds (Long Distance Transit)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Overspeed Threshold Limit (km/h)
              </label>
              <input
                type="number"
                value={speedThreshold}
                onChange={(e) => setSpeedThreshold(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-2.5 font-data-mono outline-none focus:ring-2 focus:ring-[#2170e4]"
              />
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableAudioAlerts}
                  onChange={(e) => setEnableAudioAlerts(e.target.checked)}
                  className="rounded text-[#2170e4] focus:ring-[#2170e4]"
                />
                <span className="text-gray-700 font-semibold">
                  Enable Real-time Acoustic &amp; Notification Alerts for Anomalies
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableGeofenceStrict}
                  onChange={(e) => setEnableGeofenceStrict(e.target.checked)}
                  className="rounded text-[#2170e4] focus:ring-[#2170e4]"
                />
                <span className="text-gray-700 font-semibold">
                  Strict Geofence Enforcement on Task Boundaries
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-gray-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#2170e4] text-white rounded-lg font-bold hover:bg-[#0058be]"
              >
                Save Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
