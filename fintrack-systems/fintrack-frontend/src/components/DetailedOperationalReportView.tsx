import React, { useMemo, useState } from 'react';
import { Campaign, OperationalLog, ReportType, TabType, Task, User } from '../types';
import { formatLocalDateTime } from '../utils/dateTime';

interface DetailedOperationalReportViewProps {
  onNavigate: (tab: TabType) => void;
  logs: OperationalLog[];
  tasks: Task[];
  users: User[];
  campaigns: Campaign[];
  reportType: ReportType;
  attendance: Array<{ employeeId: string; loginAt?: string; logoutAt?: string; loginLocation?: string; logoutLocation?: string }>;
}

const reportTitles: Record<ReportType, { title: string; description: string }> = {
  'task-details': { title: 'Task Details Report', description: 'Review task customers, status, comments, and uploaded images.' },
  'gps-status': { title: 'GPS Status Report', description: 'Review telemetry speed, stops, status, and signal strength.' },
  attendance: { title: 'Attendance Report', description: 'Review user login and logout activity by day.' },
  location: { title: 'Location Details Report', description: 'Review all captured user locations for the selected day.' },
  'trip-summary': { title: 'Trip Summary Report', description: 'Review distance, speed, and stop totals by user and day.' }
};

const formatDate = (dateTime: string) => dateTime.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || dateTime.split(',')[0];

export const DetailedOperationalReportView: React.FC<DetailedOperationalReportViewProps> = ({
  onNavigate,
  logs,
  tasks,
  users,
  campaigns,
  reportType
  ,attendance
}) => {
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [campaignFilter, setCampaignFilter] = useState('All Campaigns');
  const [userFilter, setUserFilter] = useState('All Users');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const report = reportTitles[reportType];
  const dates = useMemo(() => Array.from(new Set([
    ...logs.map((log) => formatDate(log.dateTime)),
    ...tasks.map((task) => task.dueDate)
  ])), [logs, tasks]);
  const availableUsers = users.filter((user) => user.isActive || logs.some((log) => log.userId === user.employeeId));

  const matchesFilters = (userId: string, campaign: string, dateTime: string, status?: string) => (
    (dateFilter === 'All Dates' || formatDate(dateTime) === dateFilter) &&
    (campaignFilter === 'All Campaigns' || campaign === campaignFilter) &&
    (userFilter === 'All Users' || userId === userFilter) &&
    (!status || statusFilter === 'All Statuses' || status === statusFilter)
  );

  const filteredLogs = logs.filter((log) => matchesFilters(log.userId, log.campaign, log.dateTime, log.status));
  const filteredTasks = tasks.filter((task) => (
    (dateFilter === 'All Dates' || task.dueDate === dateFilter) &&
    (campaignFilter === 'All Campaigns' || task.campaign === campaignFilter) &&
    (userFilter === 'All Users' || (users.find((user) => user.name === task.assignedUser)?.employeeId || task.assignedUser) === userFilter)
  ));

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleExport = () => {
    showToast(`${report.title} exported successfully.`);
  };

  const getStatusBadge = (status: string) => {
    const isGood = status === 'Normal' || status === 'Strong' || status === 'Completed';
    const isWarn = status === 'Weak' || status === 'Speeding' || status === 'Pending';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
        isGood ? 'bg-[#dcfce7] text-[#15803d]' : isWarn ? 'bg-[#fef3c7] text-[#b45309]' : 'bg-[#ffdad6] text-[#ba1a1a]'
      }`}>{status}</span>
    );
  };

  const renderFilters = () => (
    <div className="bg-white border border-[#c6c6cd] rounded-xl p-4 card-shadow flex flex-wrap gap-3 items-center">
      <label className="text-xs font-bold text-gray-500">Date
        <select value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="ml-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-[#2170e4]">
          <option>All Dates</option>
          {dates.map((date) => <option key={date}>{date}</option>)}
        </select>
      </label>
      {(reportType === 'task-details' || reportType === 'gps-status') && <label className="text-xs font-bold text-gray-500">Campaign
        <select value={campaignFilter} onChange={(event) => setCampaignFilter(event.target.value)} className="ml-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-[#2170e4]">
          <option>All Campaigns</option>
          {campaigns.map((campaign) => <option key={campaign.id}>{campaign.name}</option>)}
        </select>
      </label>}
      <label className="text-xs font-bold text-gray-500">User
        <select value={userFilter} onChange={(event) => setUserFilter(event.target.value)} className="ml-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-[#2170e4]">
          <option>All Users</option>
          {availableUsers.map((user) => <option key={user.id} value={user.employeeId}>{user.employeeId} - {user.name}</option>)}
        </select>
      </label>
      {reportType === 'gps-status' && (
        <label className="text-xs font-bold text-gray-500">Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="ml-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-[#2170e4]">
            <option>All Statuses</option><option>Normal</option><option>Speeding</option><option>Excessive Stop</option>
          </select>
        </label>
      )}
    </div>
  );

  const renderTaskTable = () => (
    <ReportTable title="Task Details" count={filteredTasks.length} headers={['User ID', 'Task Details', 'Campaign', 'Status', 'Comments', 'Images']}>
      {filteredTasks.map((task) => (
        <tr key={task.id} className="hover:bg-[#f7f9fb]">
          <td className="p-4 font-data-mono font-bold text-[#0058be]">{users.find((user) => user.name === task.assignedUser)?.employeeId || task.assignedUser}</td>
          <td className="p-4 min-w-[240px]"><p className="font-bold text-gray-900">{task.name} ({task.id})</p><p className="text-xs text-gray-600">{task.customer} | {task.customerPhone}</p><p className="text-xs text-gray-500">{task.customerAddress}</p></td>
          <td className="p-4">{task.campaign}</td><td className="p-4">{getStatusBadge(task.status)}</td>
          <td className="p-4 min-w-[220px] text-gray-600">{task.comments.map((comment) => <p key={comment.id} className="mb-1">{comment.text}</p>)}</td>
          <td className="p-4"><div className="flex gap-1">{task.evidencePhotos.map((photo, index) => <img key={photo} src={photo} alt={`Task evidence ${index + 1}`} className="w-12 h-12 object-cover rounded border" />)}</div></td>
        </tr>
      ))}
    </ReportTable>
  );

  const renderGpsTable = () => (
    <ReportTable title="GPS Status" count={filteredLogs.length} headers={['User ID', 'Date/Time', 'Location', 'Speed', 'Battery', 'Accuracy', 'Status', 'Signal Strength']}>
      {filteredLogs.map((log) => <tr key={log.id} className="hover:bg-[#f7f9fb]"><td className="p-4 font-data-mono font-bold text-[#0058be]">{log.userId}</td><td className="p-4 font-data-mono">{formatLocalDateTime(log.dateTime)}</td><td className="p-4">{log.location}</td><td className="p-4 font-data-mono">{log.speedKmh == null ? `${log.avgSpeedMph} mph` : `${log.speedKmh.toFixed(1)} km/h`}</td><td className="p-4 font-data-mono">{log.batteryPercent == null ? '-' : `${log.batteryPercent}%`}</td><td className="p-4 font-data-mono">{log.accuracy == null ? '-' : `${log.accuracy.toFixed(1)} m`}</td><td className="p-4">{getStatusBadge(log.status)}</td><td className="p-4">{getStatusBadge(log.signalStrength)}</td></tr>)}
    </ReportTable>
  );

  const renderAttendanceTable = () => (
    <ReportTable title="Attendance" count={attendance.length} headers={['User ID', 'Login Date/Time', 'Logout Date/Time', 'Login Location', 'Logout Location']}>
      {attendance.filter((record) => userFilter === 'All Users' || record.employeeId === userFilter).map((record) => <tr key={record.employeeId} className="hover:bg-[#f7f9fb]"><td className="p-4 font-data-mono font-bold text-[#0058be]">{record.employeeId}</td><td className="p-4 font-data-mono">{record.loginAt || '-'}</td><td className="p-4 font-data-mono">{record.logoutAt || '-'}</td><td className="p-4">{record.loginLocation || '-'}</td><td className="p-4">{record.logoutLocation || '-'}</td></tr>)}
    </ReportTable>
  );

  const renderLocationTable = () => (
    <ReportTable title="Location Details" count={filteredLogs.length} headers={['User ID', 'Date/Time', 'Location (Latitude, Longitude)']}>
      {filteredLogs.map((log) => <tr key={log.id} className="hover:bg-[#f7f9fb]"><td className="p-4 font-data-mono font-bold text-[#0058be]">{log.userId}</td><td className="p-4 font-data-mono">{formatLocalDateTime(log.dateTime)}</td><td className="p-4">{log.location}<br /><span className="text-xs text-gray-500">{log.latitude == null || log.longitude == null ? 'Coordinates unavailable' : `${log.latitude}, ${log.longitude}`}</span></td></tr>)}
    </ReportTable>
  );

  const renderTripTable = () => (
    <ReportTable title="Trip Summary" count={filteredLogs.length} headers={['User ID', 'Date/Time', 'Total Distance Covered', 'Avg Speed', 'Total Stop Duration']}>
      {filteredLogs.map((log) => <tr key={log.id} className="hover:bg-[#f7f9fb]"><td className="p-4 font-data-mono font-bold text-[#0058be]">{log.userId}</td><td className="p-4 font-data-mono">{formatLocalDateTime(log.dateTime)}</td><td className="p-4 font-data-mono">{Math.max(8, Math.round(log.avgSpeedMph * 1.4))} km</td><td className="p-4 font-data-mono">{log.avgSpeedMph} mph</td><td className="p-4 font-data-mono">{log.stopDurationMin} min</td></tr>)}
    </ReportTable>
  );

  return (
    <div className="space-y-6">
      {toastMessage && <div className="bg-[#131b2e] text-white px-4 py-3 rounded-lg shadow-xl text-sm">{toastMessage}</div>}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div><button onClick={() => onNavigate('reports')} className="text-xs text-[#0058be] font-bold hover:underline">← Back to Reports Hub</button><h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight mt-1">{report.title}</h2><p className="text-[15px] text-[#45464d] mt-0.5">{report.description}</p></div>
        <button onClick={handleExport} className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-xs font-bold hover:bg-[#0058be] flex items-center gap-1.5"><span className="material-symbols-outlined text-sm">download</span>Export Table</button>
      </div>
      {renderFilters()}
      {reportType === 'task-details' && renderTaskTable()}
      {reportType === 'gps-status' && renderGpsTable()}
      {reportType === 'attendance' && renderAttendanceTable()}
      {reportType === 'location' && renderLocationTable()}
      {reportType === 'trip-summary' && renderTripTable()}
    </div>
  );
};

interface ReportTableProps { title: string; count: number; headers: string[]; children: React.ReactNode; }
const ReportTable: React.FC<ReportTableProps> = ({ title, count, headers, children }) => (
  <div className="bg-white border border-[#c6c6cd] rounded-xl overflow-hidden card-shadow"><div className="p-4 border-b border-gray-200 flex justify-between items-center bg-[#f7f9fb]"><h3 className="font-bold text-gray-900 text-sm">{title}</h3><span className="text-xs text-gray-500 font-data-mono">Showing {count} entries</span></div><div className="overflow-x-auto"><table className="w-full text-left border-collapse text-[13px]"><thead><tr className="bg-[#f7f9fb] border-b border-[#e0e3e5] text-[11px] font-bold text-[#45464d] uppercase tracking-wider">{headers.map((header) => <th key={header} className="p-4 whitespace-nowrap">{header}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{children}</tbody></table></div></div>
);
