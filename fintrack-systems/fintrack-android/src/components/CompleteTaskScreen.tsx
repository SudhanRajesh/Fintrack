import React, { useState } from 'react';
import { TaskItem, ScreenType } from '../types';
import { ASSETS } from '../data/mockData';

interface CompleteTaskScreenProps {
  task: TaskItem;
  onNavigate: (screen: ScreenType) => void;
  onTaskCompleted: (taskId: string) => void;
}

export const CompleteTaskScreen: React.FC<CompleteTaskScreenProps> = ({
  task,
  onNavigate,
  onTaskCompleted,
}) => {
  const [isCompletedSuccess, setIsCompletedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activePhotoModal, setActivePhotoModal] = useState<string | null>(null);

  const handleConfirmCompletion = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsCompletedSuccess(true);
      onTaskCompleted(task.id);
    }, 600);
  };

  if (isCompletedSuccess) {
    return (
      <main className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c] px-4 py-8 flex flex-col items-center justify-center max-w-md mx-auto w-full animate-in fade-in duration-300">
        <div className="flex flex-col items-center text-center gap-6 max-w-md w-full bg-white p-8 rounded-2xl shadow-md border border-[#e2e2e2]">
          <div className="w-20 h-20 bg-[#003909] text-[#a3f69c] rounded-full flex items-center justify-center shadow-lg animate-bounce">
            <span className="material-symbols-outlined text-5xl icon-fill">
              check_circle
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="text-[26px] font-bold text-[#1a1c1c]">
              Task Completed
            </h2>
            <p className="text-[14px] text-[#454652]">
              Data successfully synced to headquarters.
            </p>
          </div>

          <div className="bg-[#f3f3f3] rounded-xl p-4 w-full flex items-center justify-between border border-[#c6c5d4]">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#000666] text-[22px]">
                receipt_long
              </span>
              <span className="text-[15px] font-bold font-mono text-[#1a1c1c]">
                #{task.id}
              </span>
            </div>
            <span className="text-[12px] font-semibold text-[#005312] bg-[#a3f69c] px-2.5 py-1 rounded-md">
              Closed
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="mt-4 w-full h-[56px] flex items-center justify-center text-[15px] font-bold border-2 border-[#000666] text-[#000666] rounded-full hover:bg-[#e0e0ff]/30 active:scale-95 transition-all cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-24">
      <main className="px-4 py-6 flex flex-col items-center justify-center max-w-md md:max-w-2xl mx-auto w-full">
        <div className="w-full bg-white rounded-2xl shadow-md border border-[#c6c5d4] p-6 flex flex-col gap-5 relative overflow-hidden">
          {/* Decorative top blue bar */}
          <div className="absolute top-0 left-0 w-full h-2 bg-[#000666]" />

          {/* Header check icon & Title */}
          <div className="flex flex-col items-center text-center gap-2 pt-2">
            <div className="w-16 h-16 bg-[#1a237e] text-white rounded-full flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-4xl icon-fill">
                task_alt
              </span>
            </div>
            <h2 className="text-[26px] font-bold text-[#1a1c1c]">
              Complete Task
            </h2>
            <p className="text-[14px] text-[#454652]">
              Are you sure you want to complete this task?
            </p>
          </div>

          {/* Task Summary Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-2">
            {/* Details */}
            <div className="bg-[#f3f3f3] rounded-xl p-4 flex flex-col gap-2.5 border border-[#eeeeee]">
              <span className="text-[11px] font-bold text-[#454652] uppercase tracking-wider">
                DETAILS
              </span>
              <div className="flex justify-between items-center text-[14px]">
                <span className="font-semibold text-[#1a1c1c]">Task ID:</span>
                <span className="font-mono bg-[#e8e8e8] px-2 py-0.5 rounded text-[13px] font-medium">
                  #{task.id}
                </span>
              </div>
              <div className="flex justify-between items-center text-[14px]">
                <span className="font-semibold text-[#1a1c1c]">Customer:</span>
                <span className="text-[#454652] font-medium">{task.customerName}</span>
              </div>
              <div className="flex justify-between items-center text-[14px]">
                <span className="font-semibold text-[#1a1c1c]">Status:</span>
                <span className="text-[12px] bg-[#cfe6f2] text-[#000666] font-semibold px-2.5 py-0.5 rounded-full">
                  In Progress
                </span>
              </div>
            </div>

            {/* Location Verified */}
            <div className="bg-[#f3f3f3] rounded-xl p-4 flex flex-col gap-2.5 border border-[#eeeeee]">
              <span className="text-[11px] font-bold text-[#454652] uppercase tracking-wider">
                LOCATION VERIFIED
              </span>
              <div className="flex items-center gap-2 text-[14px]">
                <span className="material-symbols-outlined text-[#000666] text-[18px]">
                  pin_drop
                </span>
                <span className="font-medium text-[#1a1c1c] truncate">
                  {task.address}
                </span>
              </div>
              <div className="w-full h-16 rounded-lg overflow-hidden bg-[#e2e2e2] flex items-center justify-center relative border border-[#c6c5d4]">
                <div
                  className="absolute inset-0 bg-[#eeeeee] opacity-80"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.06) 10px, rgba(0,0,0,0.06) 20px)',
                  }}
                />
                <span className="material-symbols-outlined text-[#000666] z-10 text-[26px]">
                  map
                </span>
              </div>
            </div>

            {/* Agent Notes */}
            <div className="bg-[#f3f3f3] rounded-xl p-4 flex flex-col gap-2 md:col-span-2 border border-[#eeeeee]">
              <span className="text-[11px] font-bold text-[#454652] uppercase tracking-wider">
                AGENT NOTES
              </span>
              <p className="text-[13px] text-[#1a1c1c] italic bg-white p-3 rounded-lg border-l-4 border-[#000666] leading-relaxed">
                "{task.notes || 'Customer provided secondary identification. Meter access was unobstructed. Readings confirmed against last month\'s log.'}"
              </p>
            </div>

            {/* Evidence Collected */}
            <div className="bg-[#f3f3f3] rounded-xl p-4 flex flex-col gap-2 md:col-span-2 border border-[#eeeeee]">
              <span className="text-[11px] font-bold text-[#454652] uppercase tracking-wider">
                EVIDENCE COLLECTED
              </span>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {task.evidence && task.evidence.length > 0 ? (
                  task.evidence.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => setActivePhotoModal(ev.url)}
                      className="min-w-[90px] h-20 bg-[#e2e2e2] rounded-lg overflow-hidden border border-[#c6c5d4] relative cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={ev.url}
                        alt={ev.caption || 'Evidence photo'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))
                ) : (
                  <>
                    <div
                      onClick={() => setActivePhotoModal(ASSETS.evidenceMeter)}
                      className="min-w-[90px] h-20 bg-[#e2e2e2] rounded-lg overflow-hidden border border-[#c6c5d4] relative cursor-pointer hover:opacity-90"
                    >
                      <img
                        src={ASSETS.evidenceMeter}
                        alt="Meter dial inspection"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div
                      onClick={() => setActivePhotoModal(ASSETS.evidenceYard)}
                      className="min-w-[90px] h-20 bg-[#e2e2e2] rounded-lg overflow-hidden border border-[#c6c5d4] relative cursor-pointer hover:opacity-90"
                    >
                      <img
                        src={ASSETS.evidenceYard}
                        alt="Utility box surroundings"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-3 pt-3 border-t border-[#eeeeee]">
            <button
              type="button"
              onClick={() => onNavigate('task_details')}
              className="flex-1 h-[56px] flex items-center justify-center text-[15px] font-bold border-2 border-[#000666] text-[#000666] rounded-full hover:bg-[#e0e0ff]/30 active:scale-95 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmCompletion}
              className="flex-1 h-[56px] flex items-center justify-center text-[15px] font-bold bg-[#000666] text-white rounded-full shadow-md hover:bg-[#1a237e] active:scale-95 transition-all cursor-pointer disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[20px] mr-2">
                    sync
                  </span>
                  Syncing...
                </>
              ) : (
                'Complete Task'
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Image zoom modal */}
      {activePhotoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-md w-full">
            <button
              onClick={() => setActivePhotoModal(null)}
              className="absolute -top-10 right-0 text-white p-2"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            <img
              src={activePhotoModal}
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
