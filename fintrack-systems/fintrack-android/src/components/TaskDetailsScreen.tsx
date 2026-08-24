import React, { useState, useRef } from 'react';
import { TaskItem, ScreenType } from '../types';
import { ASSETS } from '../data/mockData';

interface TaskDetailsScreenProps {
  task: TaskItem;
  onNavigate: (screen: ScreenType) => void;
  onUpdateTask: (updatedTask: TaskItem) => void;
  onSelectForCompletion: (task: TaskItem) => void;
}

export const TaskDetailsScreen: React.FC<TaskDetailsScreenProps> = ({
  task,
  onNavigate,
  onUpdateTask,
  onSelectForCompletion,
}) => {
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [newComment, setNewComment] = useState(task.notes || '');
  const [photoPreviewModal, setPhotoPreviewModal] = useState<string | null>(null);
  const [isTaskStarted, setIsTaskStarted] = useState(task.status === 'in_progress');
  const [navigatingState, setNavigatingState] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStartTask = () => {
    setIsTaskStarted(true);
    onUpdateTask({ ...task, status: 'in_progress' });
  };

  const handleSaveComment = () => {
    onUpdateTask({ ...task, notes: newComment });
    setCommentModalOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fakeUrl = URL.createObjectURL(file);
      const newEvidence = [
        ...task.evidence,
        {
          id: `ev-${Date.now()}`,
          url: fakeUrl,
          caption: file.name,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ];
      onUpdateTask({ ...task, evidence: newEvidence });
    }
  };

  const handleTriggerCamera = () => {
    // If no real file uploaded, add one of the evidence assets for demonstration
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-20">
      <main className="px-4 py-4 flex flex-col gap-4 max-w-md md:max-w-2xl mx-auto w-full">
        {/* Status & GPS Card */}
        <div className="flex justify-between items-center bg-[#f3f3f3] p-4 rounded-xl shadow-xs border border-[#c6c5d4]">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#88d982] text-[24px]">
              satellite_alt
            </span>
            <div>
              <p className="text-[11px] text-[#454652] uppercase tracking-wider font-semibold">
                GPS STATUS
              </p>
              <p className="text-[15px] text-[#005312] font-bold">
                Active
              </p>
            </div>
          </div>
          <div className="bg-[#ffdad6] text-[#93000a] px-3 py-1 rounded-full text-[12px] font-bold uppercase tracking-wide">
            High Priority
          </div>
        </div>

        {/* Customer Card */}
        <section className="bg-white rounded-2xl shadow-xs overflow-hidden border border-[#e2e2e2]">
          <div className="p-5 border-b border-[#eeeeee]">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h2 className="text-[24px] font-bold text-[#000666] leading-tight">
                  {task.customerName}
                </h2>
                <p className="text-[13px] text-[#454652]">
                  Account ID: {task.accountId || `#ACC-${task.id}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#454652] uppercase tracking-wider font-semibold">
                  TOTAL DUE
                </p>
                <p className="text-[24px] font-extrabold text-[#ba1a1a]">
                  {task.currency}{task.amountDue.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-3 border-t border-[#f3f3f3]">
              {/* Contact Info */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#767683] text-[20px]">
                    phone_iphone
                  </span>
                  <div>
                    <p className="text-[11px] text-[#454652]">Primary Mobile</p>
                    <p className="text-[14px] text-[#1a1c1c] font-semibold">
                      {task.phonePrimary}
                    </p>
                  </div>
                  <a
                    href={`tel:${task.phonePrimary}`}
                    aria-label="Call primary phone"
                    className="ml-auto w-10 h-10 rounded-full bg-[#cfe6f2] text-[#000666] flex items-center justify-center hover:bg-[#b4cad6] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">call</span>
                  </a>
                </div>

                {task.phoneSecondary && (
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#767683] text-[20px]">
                      phone
                    </span>
                    <div>
                      <p className="text-[11px] text-[#454652]">Secondary</p>
                      <p className="text-[14px] text-[#1a1c1c]">
                        {task.phoneSecondary}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Address Info */}
              <div className="flex flex-col gap-3 border-t md:border-t-0 md:border-l border-[#eeeeee] pt-3 md:pt-0 md:pl-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#767683] text-[20px] mt-0.5">
                    home
                  </span>
                  <div>
                    <p className="text-[11px] text-[#454652]">Address</p>
                    <p className="text-[13px] text-[#1a1c1c] font-medium leading-snug">
                      {task.address}
                      <br />
                      {task.district}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#767683] text-[20px]">
                    flag
                  </span>
                  <div>
                    <p className="text-[11px] text-[#454652]">Landmark</p>
                    <p className="text-[13px] text-[#1a1c1c]">{task.landmark}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Map Snippet */}
          <div className="w-full h-44 bg-[#e2e2e2] relative overflow-hidden">
            <img
              src={task.location.mapSnippetUrl || ASSETS.mapTaskDetails}
              alt="Task Location Map"
              className="w-full h-full object-cover opacity-90"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />

            <button
              onClick={() => {
                setNavigatingState(true);
                setTimeout(() => setNavigatingState(false), 2000);
              }}
              className="absolute bottom-3 right-3 bg-[#000666] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-md flex items-center gap-2 hover:bg-[#1a237e] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {navigatingState ? 'near_me' : 'directions'}
              </span>
              {navigatingState ? 'Navigating in Maps...' : 'Navigate'}
            </button>
          </div>
        </section>

        {/* Existing Notes / Evidence display */}
        {task.notes && (
          <div className="bg-white rounded-xl border border-[#c6c5d4] p-3.5 shadow-xs">
            <p className="text-[11px] font-semibold text-[#454652] uppercase tracking-wider mb-1">
              Field Notes / Remarks
            </p>
            <p className="text-[13px] text-[#1a1c1c] italic bg-[#f3f3f3] p-2.5 rounded-lg border-l-4 border-[#000666]">
              "{task.notes}"
            </p>
          </div>
        )}

        {task.evidence && task.evidence.length > 0 && (
          <div className="bg-white rounded-xl border border-[#c6c5d4] p-3.5 shadow-xs">
            <p className="text-[11px] font-semibold text-[#454652] uppercase tracking-wider mb-2">
              Attached Evidence ({task.evidence.length})
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {task.evidence.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setPhotoPreviewModal(ev.url)}
                  className="w-16 h-16 rounded-lg bg-[#e2e2e2] overflow-hidden border border-[#c6c5d4] shrink-0 cursor-pointer hover:opacity-90"
                >
                  <img
                    src={ev.url}
                    alt={ev.caption || 'Evidence'}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Grid */}
        <section className="grid grid-cols-2 gap-3 pt-1">
          {/* Start Task (col-span-2) */}
          <button
            onClick={handleStartTask}
            className={`col-span-2 rounded-xl h-14 flex items-center justify-center gap-2 text-[15px] font-medium shadow-xs transition-colors cursor-pointer ${
              isTaskStarted
                ? 'bg-[#1a237e] text-white border-2 border-[#8690ee]'
                : 'bg-[#000666] text-white hover:bg-[#1a237e]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">
              {isTaskStarted ? 'schedule' : 'play_arrow'}
            </span>
            {isTaskStarted ? 'Task In Progress' : 'Start Task'}
          </button>

          {/* Add Comment */}
          <button
            onClick={() => setCommentModalOpen(true)}
            className="bg-white border border-[#c6c5d4] text-[#1a1c1c] rounded-xl h-14 flex items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#f3f3f3] transition-colors cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[20px] text-[#454652]">
              add_comment
            </span>
            Add Comment
          </button>

          {/* Take Photo */}
          <button
            onClick={handleTriggerCamera}
            className="bg-white border border-[#c6c5d4] text-[#1a1c1c] rounded-xl h-14 flex items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#f3f3f3] transition-colors cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[20px] text-[#454652]">
              photo_camera
            </span>
            Take Photo
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          {/* Complete Task */}
          <button
            onClick={() => {
              onSelectForCompletion(task);
              onNavigate('complete_task');
            }}
            className="bg-[#88d982] text-[#005312] rounded-xl h-14 flex items-center justify-center gap-2 text-[14px] font-bold shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] icon-fill">
              check_circle
            </span>
            Complete Task
          </button>

          {/* Mark Pending */}
          <button
            onClick={() => {
              onSelectForCompletion(task);
              onNavigate('mark_pending');
            }}
            className="bg-[#ffdad6] text-[#93000a] rounded-xl h-14 flex items-center justify-center gap-2 text-[14px] font-bold shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              pending
            </span>
            Mark Pending
          </button>
        </section>
      </main>

      {/* Comment Modal */}
      {commentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#e2e2e2]">
            <h3 className="text-[18px] font-bold text-[#000666] mb-2">
              Add Field Comment
            </h3>
            <p className="text-[13px] text-[#454652] mb-3">
              Add observations, customer response, or follow-up instructions.
            </p>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={4}
              placeholder="e.g. Customer promised cash settlement tomorrow at 10 AM..."
              className="w-full p-3 border border-[#c6c5d4] rounded-xl text-[14px] focus:outline-none focus:border-[#000666]"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setCommentModalOpen(false)}
                className="flex-1 h-11 border border-[#767683] text-[#1a1c1c] rounded-full text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveComment}
                className="flex-1 h-11 bg-[#000666] text-white rounded-full text-[13px] font-medium"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Preview Modal */}
      {photoPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-md w-full">
            <button
              onClick={() => setPhotoPreviewModal(null)}
              className="absolute -top-10 right-0 text-white p-2"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            <img
              src={photoPreviewModal}
              alt="Evidence preview"
              className="w-full max-h-[80vh] object-contain rounded-xl"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
