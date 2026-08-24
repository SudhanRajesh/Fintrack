import React, { useState } from 'react';
import { Task, TaskStatus, User } from '../types';

const today = new Date().toISOString().slice(0, 10);

interface TaskManagementViewProps {
  tasks: Task[];
  users: User[];
  campaigns: string[];
  onAddTask: (newTask: Task) => void;
  onUpdateTask: (updatedTask: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TaskManagementView: React.FC<TaskManagementViewProps> = ({
  tasks,
  users,
  campaigns,
  onAddTask,
  onUpdateTask,
  onDeleteTask
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('All');
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [openActionDropdownId, setOpenActionDropdownId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New task form state
  const [newTaskForm, setNewTaskForm] = useState({
    name: '',
    customer: '',
    customerPhone: '',
    customerAddress: '',
    customerLandmark: '',
    campaign: campaigns[0] || '',
    amount: 1000,
    assignedUser: users.find((user) => user.isActive)?.name || '',
    status: 'New' as TaskStatus,
    dueDate: today,
    lat: 41.8781,
    lng: -87.6298,
    notes: ''
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customer.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesAssignee = assigneeFilter === 'All' || t.assignedUser.includes(assigneeFilter);

    return matchesSearch && matchesStatus && matchesAssignee;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedTaskIds(filteredTasks.map((t) => t.id));
    } else {
      setSelectedTaskIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.name || !newTaskForm.customer || !newTaskForm.campaign || !newTaskForm.assignedUser) return;

    const newTask: Task = {
      id: `TRK-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newTaskForm.name,
      customer: newTaskForm.customer,
      customerPhone: newTaskForm.customerPhone || '+1 (555) 000-0000',
      customerAddress: newTaskForm.customerAddress || 'Chicago Metro Area',
      customerLandmark: newTaskForm.customerLandmark || 'Central Staging',
      campaign: newTaskForm.campaign,
      amount: Number(newTaskForm.amount) || 0,
      assignedUser: newTaskForm.assignedUser,
      status: newTaskForm.status,
      dueDate: newTaskForm.dueDate,
      createdAt: new Date().toISOString(),
      coordinates: { lat: Number(newTaskForm.lat), lng: Number(newTaskForm.lng) },
      notes: newTaskForm.notes,
      comments: [
        {
          id: `c-${Date.now()}`,
          author: 'Admin (You)',
          avatarInitials: 'AD',
          text: 'Task initiated through manual management portal.',
          timestamp: 'Just now'
        }
      ],
      timeline: [
        {
          id: `tl-${Date.now()}`,
          title: `Task Created and assigned to ${newTaskForm.assignedUser}`,
          timestamp: 'Just now',
          isPrimary: true
        }
      ],
      evidencePhotos: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC1h-u0m1HCBIXNN2brhYQv-4VXncjOrWUGvMdOOQggTZzWepTBavyKiOXY3AEf4YBHJFT5BTH6ywcHCrlVPq-r52OmMfssJhe3Tf3XQVwd8hvkPVV4BR_JmSpXkxM0z9cnytbL91P5ElP8zKxgKnGZWLQ9zj029eFVxUp7vq3sTJrPOcoSJliiP5QynTApVht58a4kaoF-Va7k1lEgSbRadBqsq797Gok4gqI9DBC-VhUhLL9Ximf8yg'
      ]
    };

    onAddTask(newTask);
    setShowCreateModal(false);
    showToast(`Task ${newTask.id} created successfully!`);
    setNewTaskForm({
      name: '',
      customer: '',
      customerPhone: '',
      customerAddress: '',
      customerLandmark: '',
      campaign: campaigns[0] || '',
      amount: 1000,
      assignedUser: users.find((user) => user.isActive)?.name || '',
      status: 'New',
      dueDate: today,
      lat: 41.8781,
      lng: -87.6298,
      notes: ''
    });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingTask || !newCommentText.trim()) return;

    const updated: Task = {
      ...viewingTask,
      comments: [
        ...viewingTask.comments,
        {
          id: `c-${Date.now()}`,
          author: 'Admin (You)',
          avatarInitials: 'AD',
          text: newCommentText.trim(),
          timestamp: 'Just now'
        }
      ]
    };

    onUpdateTask(updated);
    setViewingTask(updated);
    setNewCommentText('');
    showToast('Comment appended to task activity log.');
  };

  const handleExportTasks = () => {
    const csvContent =
      'Task ID,Name,Customer,Amount,Assigned User,Status,Due Date\n' +
      tasks
        .map(
          (t) =>
            `${t.id},"${t.name}","${t.customer}",${t.amount},"${t.assignedUser}",${t.status},${t.dueDate}`
        )
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `FinTrack_Tasks_Manifest_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Task manifest exported successfully to CSV.');
  };

  const handleBulkUploadSimulate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      showToast(`Uploaded ${files[0].name} - 12 tasks imported successfully!`);
      setShowBulkUpload(false);
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'New':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#d8e2ff] text-[#0058be]">
            New
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fef3c7] text-[#b45309]">
            Pending
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#d8e2ff] text-[#0058be]">
            In Progress
          </span>
        );
      case 'Reassigned':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#f3e8ff] text-[#7e22ce]">
            Reassigned
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcfce7] text-[#15803d]">
            Completed
          </span>
        );
    }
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

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight">Task Management</h2>
          <p className="text-[15px] text-[#45464d] mt-1">
            Assign, monitor, and update field recovery operations.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <button
            onClick={handleExportTasks}
            className="px-4 py-2 bg-white border border-[#c6c6cd] rounded-lg text-[13px] font-semibold text-[#191c1e] flex items-center gap-2 hover:bg-[#f2f4f6] transition-colors card-shadow cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Export
          </button>
          <button
            onClick={() => setShowBulkUpload(!showBulkUpload)}
            className={`px-4 py-2 border rounded-lg text-[13px] font-semibold flex items-center gap-2 transition-colors card-shadow cursor-pointer ${
              showBulkUpload
                ? 'bg-[#2170e4] text-white border-[#2170e4]'
                : 'bg-white border-[#c6c6cd] text-[#191c1e] hover:bg-[#f2f4f6]'
            }`}
          >
            <span className="material-symbols-outlined text-sm">cloud_upload</span>
            Bulk Upload
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 hover:bg-[#0058be] transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            + Manual Task
          </button>
        </div>
      </div>

      {/* Bulk Upload Drag & Drop Zone */}
      {showBulkUpload && (
        <div className="bg-white border-2 border-dashed border-[#2170e4] rounded-xl p-8 text-center animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="w-14 h-14 rounded-full bg-[#d8e2ff] text-[#0058be] flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-3xl">cloud_upload</span>
          </div>
          <h3 className="text-base font-bold text-gray-900">
            Drag and drop CSV task files here to bulk import
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Supports .csv files with coordinates, customer manifests, and recovery amounts.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <label className="px-4 py-2 bg-[#131b2e] text-white text-xs font-semibold rounded-lg cursor-pointer hover:bg-[#2170e4] transition-colors">
              Browse Local File
              <input type="file" accept=".csv" onChange={handleBulkUploadSimulate} className="hidden" />
            </label>
            <button
              onClick={() => showToast('Sample FinTrack Task CSV Template downloaded.')}
              className="px-4 py-2 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Download Sample Template
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-[#c6c6cd] rounded-xl p-4 card-shadow flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Task ID or Customer..."
            className="w-full pl-9 pr-4 py-2 bg-[#f2f4f6] border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-[#2170e4] outline-none"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:ring-2 focus:ring-[#2170e4] outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Reassigned">Reassigned</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Assignee Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Assignee:</span>
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:ring-2 focus:ring-[#2170e4] outline-none"
            >
              <option value="All">All Assignees</option>
              <option value="Unassigned">Unassigned</option>
              <option value="J. Smith">J. Smith</option>
              <option value="M. Rivera">M. Rivera</option>
              <option value="J. Anderson">J. Anderson</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Table */}
      <div className="bg-white border border-[#c6c6cd] rounded-xl overflow-hidden card-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f7f9fb] border-b border-[#e0e3e5] text-[11px] font-bold text-[#45464d] uppercase tracking-wider">
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedTaskIds.length === filteredTasks.length && filteredTasks.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-[#2170e4] focus:ring-[#2170e4]"
                  />
                </th>
                <th className="p-4">Task ID</th>
                <th className="p-4">Task Name</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Assigned User</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13.5px]">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    No recovery tasks matching your current filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    className={`hover:bg-[#f7f9fb] transition-colors ${
                      selectedTaskIds.includes(t.id) ? 'bg-[#f2f4f6]' : ''
                    }`}
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedTaskIds.includes(t.id)}
                        onChange={() => handleToggleSelect(t.id)}
                        className="rounded border-gray-300 text-[#2170e4] focus:ring-[#2170e4]"
                      />
                    </td>
                    <td className="p-4 font-data-mono font-bold text-[#0058be]">
                      <button
                        onClick={() => setViewingTask(t)}
                        className="hover:underline cursor-pointer text-left"
                      >
                        {t.id}
                      </button>
                    </td>
                    <td className="p-4 font-semibold text-[#191c1e]">{t.name}</td>
                    <td className="p-4 text-gray-700">{t.customer}</td>
                    <td className="p-4 font-data-mono font-bold text-gray-900">
                      ${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-4">
                      <span className="text-gray-700">{t.assignedUser}</span>
                    </td>
                    <td className="p-4">{getStatusBadge(t.status)}</td>
                    <td className="p-4 text-right relative">
                      <button
                        onClick={() =>
                          setOpenActionDropdownId(openActionDropdownId === t.id ? null : t.id)
                        }
                        className="p-1.5 text-gray-500 hover:text-gray-900 rounded hover:bg-gray-100 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>

                      {openActionDropdownId === t.id && (
                        <div className="absolute right-4 top-10 w-36 bg-white rounded-lg shadow-xl border border-gray-200 z-30 p-1 text-xs text-left">
                          <button
                            onClick={() => {
                              setViewingTask(t);
                              setOpenActionDropdownId(null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-gray-100 text-gray-800 flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-xs">visibility</span>
                            View Details
                          </button>
                          <button
                            onClick={() => {
                              const newStatus: TaskStatus = t.status === 'Completed' ? 'Pending' : 'Completed';
                              onUpdateTask({ ...t, status: newStatus });
                              setOpenActionDropdownId(null);
                              showToast(`Task ${t.id} updated to ${newStatus}`);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-gray-100 text-gray-800 flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-xs">sync</span>
                            Toggle Status
                          </button>
                          <button
                            onClick={() => {
                              onDeleteTask(t.id);
                              setOpenActionDropdownId(null);
                              showToast(`Task ${t.id} removed from system.`);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-red-50 text-red-600 flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-xs">delete</span>
                            Delete Task
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Details Modal (Screen 4 Modal) */}
      {viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 my-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-[#f7f9fb]">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Task Details - {viewingTask.id}
                </h3>
                {getStatusBadge(viewingTask.status)}
              </div>
              <button
                onClick={() => setViewingTask(null)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column (Details, Timeline, Comments) */}
              <div className="md:col-span-7 space-y-6">
                {/* Customer Information */}
                <div className="bg-[#f7f9fb] p-4 rounded-xl border border-gray-200">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Customer Information
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Name:</span>
                      <span className="font-bold text-gray-900">{viewingTask.customer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Contact:</span>
                      <span className="font-data-mono text-[#0058be] font-bold">{viewingTask.customerPhone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Address:</span>
                      <span className="text-gray-800 text-right">{viewingTask.customerAddress}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Landmark:</span>
                      <span className="text-gray-800">{viewingTask.customerLandmark}</span>
                    </div>
                  </div>
                </div>

                {/* Assignment & Recovery Details */}
                <div className="bg-[#f7f9fb] p-4 rounded-xl border border-gray-200">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Assignment &amp; Valuation
                  </h4>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-400 uppercase">Valuation</p>
                      <p className="text-sm font-bold text-gray-900 font-data-mono mt-0.5">
                        ${viewingTask.amount.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-400 uppercase">Due Date</p>
                      <p className="text-xs font-bold text-gray-900 font-data-mono mt-1">
                        {viewingTask.dueDate}
                      </p>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-400 uppercase">Assigned To</p>
                      <p className="text-xs font-bold text-[#0058be] mt-1 truncate">
                        {viewingTask.assignedUser}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Activity Timeline
                  </h4>
                  <div className="space-y-3 border-l-2 border-gray-200 ml-2 pl-4 text-xs">
                    {viewingTask.timeline.map((tl) => (
                      <div key={tl.id} className="relative">
                        <div
                          className={`absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full ${
                            tl.isPrimary ? 'bg-[#2170e4]' : 'bg-gray-400'
                          }`}
                        ></div>
                        <p className="font-semibold text-gray-900">{tl.title}</p>
                        <p className="text-[10px] text-gray-400 font-data-mono">{tl.timestamp}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Comments Thread */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Comments &amp; Field Notes
                  </h4>
                  <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                    {viewingTask.comments.map((c) => (
                      <div key={c.id} className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-gray-800">{c.author}</span>
                          <span className="text-[10px] text-gray-400 font-data-mono">{c.timestamp}</span>
                        </div>
                        <p className="text-gray-600">{c.text}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Add an update note..."
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#2170e4] outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-[#2170e4] text-white rounded-lg text-xs font-semibold hover:bg-[#0058be]"
                    >
                      Post
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column (Map coordinates & Photo Evidence) */}
              <div className="md:col-span-5 space-y-6">
                {/* Target Location Preview */}
                <div className="bg-[#f7f9fb] p-4 rounded-xl border border-gray-200">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Target Location Coordinates
                  </h4>
                  <p className="text-xs text-gray-600 font-data-mono mb-3">
                    Lat: {viewingTask.coordinates.lat}° , Lng: {viewingTask.coordinates.lng}°
                  </p>
                  <div className="h-40 rounded-lg overflow-hidden border border-gray-300 relative shadow-inner bg-gray-200">
                    <img
                      alt="Map Location"
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuByPE2cwFCYmJxhZjww9oBtn64wK-jCdedfo0MhjvKSGM3V-Gbiojg_MQp81iMy7AUy7BYGTkLYz3dTjG4Wx2Tc6yx-HW9r8i8JOevobLZeoapiDu6U1KXrLEXU4PNUxysR_A7a5hY_RbgNCMv05Q59D-xF0NODqsSPts-b80PZX1lDWhDbBiiRPhSShuxJK5jWFdtQ2Sb0NbB35ikWzNv5prqcV7vK4o39CJvoa47wWkumW64sS7G-WQ"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 bg-[#ba1a1a] rounded-full border-2 border-white shadow-xl flex items-center justify-center text-white text-xs font-bold animate-bounce">
                        📍
                      </div>
                    </div>
                  </div>
                </div>

                {/* Photo Evidence */}
                <div className="bg-[#f7f9fb] p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Photo Evidence
                    </h4>
                    <span className="text-[10px] text-gray-400">1 Captured</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {viewingTask.evidencePhotos.map((photo, idx) => (
                      <div key={idx} className="rounded-lg overflow-hidden border border-gray-300 shadow-xs relative group aspect-4/3">
                        <img
                          alt="Evidence Capture"
                          className="w-full h-full object-cover"
                          src={photo}
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                          View High Res
                        </div>
                      </div>
                    ))}
                    <div
                      onClick={() => showToast('Field agent photo upload module opened.')}
                      className="border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 p-3 hover:border-gray-400 cursor-pointer text-center"
                    >
                      <span className="material-symbols-outlined text-xl mb-1">add_a_photo</span>
                      <span className="text-[10px] font-semibold">+ Upload Evidence</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200 bg-[#f7f9fb] flex justify-end gap-3">
              <button
                onClick={() => setViewingTask(null)}
                className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Task Creation Modal (Screen 4 New Task Modal) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 my-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-[#f7f9fb]">
              <h3 className="text-lg font-bold text-gray-900">Create New Recovery Task</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Task Title / Type *</label>
                  <input
                    type="text"
                    required
                    value={newTaskForm.name}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, name: e.target.value })}
                    placeholder="e.g. Commercial Vehicle Repossession"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-[#2170e4] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Customer / Debtor *</label>
                  <input
                    type="text"
                    required
                    value={newTaskForm.customer}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, customer: e.target.value })}
                    placeholder="e.g. John Doe / Global Tech"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-[#2170e4] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newTaskForm.customerPhone}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, customerPhone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Recovery Valuation ($)</label>
                  <input
                    type="number"
                    value={newTaskForm.amount}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, amount: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs font-data-mono outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newTaskForm.dueDate}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs font-data-mono outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={newTaskForm.customerAddress}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, customerAddress: e.target.value })}
                    placeholder="742 Evergreen Terrace, Chicago, IL"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Assign Agent</label>
                  <select
                    required
                    value={newTaskForm.assignedUser}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, assignedUser: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#2170e4]"
                  >
                    <option value="" disabled>Select user</option>
                    {users.filter((user) => user.isActive).map((user) => (
                      <option key={user.id} value={user.name}>{user.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Campaign *</label>
                <select
                  required
                  value={newTaskForm.campaign}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, campaign: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#2170e4]"
                >
                  <option value="" disabled>Select campaign</option>
                  {campaigns.map((campaign) => <option key={campaign} value={campaign}>{campaign}</option>)}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Operational Notes</label>
                <textarea
                  rows={2}
                  value={newTaskForm.notes}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, notes: e.target.value })}
                  placeholder="Gate code, lien reference numbers, or retrieval instructions..."
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2170e4] text-white rounded-lg font-bold hover:bg-[#0058be]"
                >
                  Create &amp; Dispatch Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
