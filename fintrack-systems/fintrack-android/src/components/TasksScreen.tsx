import React, { useState } from 'react';
import { TaskItem, ScreenType } from '../types';

interface TasksScreenProps {
  tasks: TaskItem[];
  onSelectTask: (task: TaskItem) => void;
  onNavigate: (screen: ScreenType) => void;
}

export const TasksScreen: React.FC<TasksScreenProps> = ({
  tasks,
  onSelectTask,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'pending' | 'completed'>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [callModalTask, setCallModalTask] = useState<TaskItem | null>(null);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.accountId && task.accountId.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    if (statusFilter === 'new') return task.status === 'new' || task.status === 'in_progress';
    if (statusFilter === 'pending') return task.status === 'pending';
    if (statusFilter === 'completed') return task.status === 'completed';
    return true;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-28">
      <main className="flex-1 px-4 pt-3 max-w-md md:max-w-3xl mx-auto w-full space-y-4">
        {/* Search & Filter Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#454652] text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or ID"
              className="w-full h-12 pl-10 pr-4 bg-white border border-[#c6c5d4] rounded-xl text-[14px] text-[#1a1c1c] placeholder:text-[#767683] focus:outline-none focus:border-[#000666] focus:ring-1 focus:ring-[#000666] shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767683] hover:text-black"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            aria-label="Filter tasks"
            className={`flex items-center justify-center h-12 w-12 bg-white border rounded-xl shadow-xs transition-colors cursor-pointer ${
              statusFilter !== 'all' || showFilterMenu
                ? 'border-[#000666] text-[#000666] bg-[#e0e0ff]/30'
                : 'border-[#c6c5d4] text-[#454652] hover:bg-[#e8e8e8]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </button>
        </div>

        {/* Filter Chips row if active or opened */}
        {showFilterMenu && (
          <div className="flex gap-2 overflow-x-auto pb-1 animate-in fade-in duration-200">
            {(['all', 'new', 'pending', 'completed'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  setStatusFilter(filter);
                }}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-[#000666] text-white'
                    : 'bg-[#eeeeee] text-[#454652] hover:bg-[#e2e2e2]'
                }`}
              >
                {filter === 'all'
                  ? 'All Tasks'
                  : filter === 'new'
                  ? 'New & In Progress'
                  : filter === 'pending'
                  ? 'Pending'
                  : 'Completed'}
              </button>
            ))}
          </div>
        )}

        {/* Section Header */}
        <div className="flex justify-between items-end pt-1">
          <h2 className="text-[20px] font-bold text-[#1a1c1c]">Today's Tasks</h2>
          <span className="text-[12px] text-[#454652] font-medium">Oct 24, 2023</span>
        </div>

        {/* Task List */}
        <div className="flex flex-col gap-3.5">
          {filteredTasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#c6c5d4] p-8 text-center">
              <span className="material-symbols-outlined text-4xl text-[#767683] mb-2">
                find_in_page
              </span>
              <p className="text-[15px] font-semibold text-[#1a1c1c]">No tasks found</p>
              <p className="text-[13px] text-[#454652] mt-1">Try adjusting your search query or filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="mt-3 text-[13px] text-[#000666] font-semibold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            filteredTasks.map((task) => {
              if (task.status === 'completed') {
                return (
                  <div
                    key={task.id}
                    onClick={() => {
                      onSelectTask(task);
                      onNavigate('task_details');
                    }}
                    className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] p-4 flex flex-col gap-3 relative overflow-hidden opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    {/* Status Bar Indicator */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#005312]" />

                    <div className="flex justify-between items-start pl-2">
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#454652] font-mono uppercase tracking-wider">
                          #{task.id}
                        </span>
                        <h3 className="text-[16px] font-semibold text-[#454652] mt-0.5 line-through">
                          {task.customerName}
                        </h3>
                      </div>
                      <span className="text-[12px] bg-[#a3f69c] text-[#005312] px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">
                        <span className="material-symbols-outlined text-[14px] icon-fill">
                          check_circle
                        </span>
                        Completed
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 pl-2 mt-1">
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#454652]">Amount Collected</span>
                        <span className="text-[16px] text-[#1a1c1c] font-bold">
                          {task.currency}{(task.amountCollected || task.amountDue).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#454652]">Completed On</span>
                        <span className="text-[14px] text-[#1a1c1c]">
                          {task.completedAt || 'Today, 10:30 AM'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }

              if (task.status === 'pending') {
                return (
                  <div
                    key={task.id}
                    className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] p-4 flex flex-col gap-3 relative overflow-hidden"
                  >
                    {/* Status Bar Indicator */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#4c616c]" />

                    <div className="flex justify-between items-start pl-2">
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#454652] font-mono uppercase tracking-wider">
                          #{task.id}
                        </span>
                        <h3 className="text-[16px] font-semibold text-[#1a1c1c] mt-0.5">
                          {task.customerName}
                        </h3>
                      </div>
                      <span className="text-[12px] bg-[#cfe6f2] text-[#071e27] px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        Pending
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 pl-2 mt-1">
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#454652]">Loan Amount</span>
                        <span className="text-[16px] text-[#1a1c1c] font-bold">
                          {task.currency}{task.amountDue.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[12px] text-[#ba1a1a] font-semibold">Overdue</span>
                        <span className="text-[14px] text-[#ba1a1a] font-medium">
                          {task.dueDate}
                        </span>
                      </div>
                    </div>

                    <div className="bg-[#f3f3f3] rounded-lg p-3 mt-1 flex flex-col gap-2 ml-2">
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-[#454652] text-[18px] mt-0.5">
                          location_on
                        </span>
                        <div className="flex flex-col">
                          <span className="text-[14px] text-[#1a1c1c] font-medium">
                            {task.address}
                          </span>
                          <span className="text-[12px] text-[#454652]">
                            Landmark: {task.landmark}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#454652] text-[18px]">
                          call
                        </span>
                        <span className="text-[14px] text-[#1a1c1c]">
                          {task.phonePrimary}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-1 pl-2">
                      <button
                        onClick={() => {
                          onSelectTask(task);
                          onNavigate('task_details');
                        }}
                        className="flex-1 h-12 border border-[#767683] rounded-lg text-[14px] font-medium text-[#000666] flex items-center justify-center gap-2 hover:bg-[#e2e2e2] transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => {
                          onSelectTask(task);
                          onNavigate('task_details');
                        }}
                        aria-label="Start pending task"
                        className="w-12 h-12 bg-[#000666] text-white rounded-lg flex items-center justify-center shadow-xs hover:bg-[#1a237e] transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          play_arrow
                        </span>
                      </button>
                    </div>
                  </div>
                );
              }

              // Default: 'new' or 'in_progress'
              return (
                <div
                  key={task.id}
                  className="bg-white rounded-xl shadow-xs border border-[#c6c5d4] p-4 flex flex-col gap-3 relative overflow-hidden"
                >
                  {/* Status Bar Indicator */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#000666]" />

                  <div className="flex justify-between items-start pl-2">
                    <div className="flex flex-col">
                      <span className="text-[12px] text-[#454652] font-mono uppercase tracking-wider">
                        #{task.id}
                      </span>
                      <h3 className="text-[16px] font-semibold text-[#1a1c1c] mt-0.5">
                        {task.customerName}
                      </h3>
                    </div>
                    <span className="text-[12px] bg-[#e0e0ff] text-[#000767] px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[14px]">fiber_new</span>
                      New
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 pl-2 mt-1">
                    <div className="flex flex-col">
                      <span className="text-[12px] text-[#454652]">Loan Amount</span>
                      <span className="text-[16px] text-[#000666] font-bold">
                        {task.currency}{task.amountDue.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[12px] text-[#454652]">Due Date</span>
                      <span className="text-[14px] text-[#1a1c1c] font-medium">
                        {task.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#f3f3f3] rounded-lg p-3 mt-1 flex flex-col gap-2 ml-2">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[#454652] text-[18px] mt-0.5">
                        location_on
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[14px] text-[#1a1c1c] font-medium">
                          {task.address}
                        </span>
                        <span className="text-[12px] text-[#454652]">
                          Landmark: {task.landmark}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#454652] text-[18px]">
                        call
                      </span>
                      <span className="text-[14px] text-[#1a1c1c]">
                        {task.phonePrimary}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-1 pl-2">
                    <button
                      onClick={() => {
                        onSelectTask(task);
                        onNavigate('task_details');
                      }}
                      className="flex-1 h-12 bg-[#000666] text-white rounded-lg text-[14px] font-medium flex items-center justify-center gap-2 shadow-xs hover:bg-[#1a237e] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        navigation
                      </span>
                      Start Task
                    </button>
                    <button
                      onClick={() => setCallModalTask(task)}
                      aria-label="Call customer"
                      className="w-12 h-12 border border-[#767683] rounded-lg text-[#000666] flex items-center justify-center hover:bg-[#e2e2e2] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">call</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Call Dialog Simulation */}
      {callModalTask && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#e2e2e2]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-[#cfe6f2] text-[#000666] flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">call</span>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#1a1c1c]">
                  Call {callModalTask.customerName}
                </h3>
                <p className="text-[13px] text-[#454652]">{callModalTask.phonePrimary}</p>
              </div>
            </div>
            <p className="text-[13px] text-[#454652] mb-4">
              Connect via cellular dialer or recording proxy for compliance verification.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCallModalTask(null)}
                className="flex-1 h-11 border border-[#767683] text-[#1a1c1c] rounded-full text-[13px] font-medium"
              >
                Cancel
              </button>
              <a
                href={`tel:${callModalTask.phonePrimary}`}
                onClick={() => setCallModalTask(null)}
                className="flex-1 h-11 bg-[#000666] text-white rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">phone</span>
                Dial
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
