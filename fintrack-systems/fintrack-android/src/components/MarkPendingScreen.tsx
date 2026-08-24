import React, { useState, useRef } from 'react';
import { TaskItem, ScreenType } from '../types';

interface MarkPendingScreenProps {
  task: TaskItem;
  onNavigate: (screen: ScreenType) => void;
  onSavePending: (taskId: string, reason: string, comment: string) => void;
}

export const MarkPendingScreen: React.FC<MarkPendingScreenProps> = ({
  task,
  onNavigate,
  onSavePending,
}) => {
  const [reason, setReason] = useState(task.pendingReason || 'customer_unavailable');
  const [comment, setComment] = useState(task.pendingComment || '');
  const [evidencePhotos, setEvidencePhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setEvidencePhotos((prev) => [...prev, url]);
    }
  };

  const handleSave = () => {
    if (!comment.trim()) {
      setErrorMessage('Please provide comments explaining the reason for pending status.');
      return;
    }
    setErrorMessage('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      onSavePending(task.id, reason, comment);
      onNavigate('tasks');
    }, 500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-36">
      <main className="flex-1 flex flex-col px-4 py-4 gap-4 max-w-md md:max-w-xl mx-auto w-full">
        {/* Page Title & Context */}
        <div className="flex flex-col gap-1">
          <h1 className="text-[26px] font-bold text-[#1a1c1c]">
            Mark Pending
          </h1>
          <p className="text-[14px] text-[#454652]">
            Update collection status for Account {task.accountId || `#ACC-${task.id}`}
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-[#ffdad6] rounded-xl p-4 flex gap-3.5 items-start shadow-xs border border-[#ba1a1a]/20">
          <span className="material-symbols-outlined icon-fill text-[#ba1a1a] text-[24px] shrink-0 mt-0.5">
            warning
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-[14px] text-[#93000a] font-bold">
              Action Requires Review
            </h2>
            <p className="text-[13px] text-[#93000a] leading-relaxed">
              Marking this account as pending will suspend automated follow-ups for 72 hours and flag the file for manager review.
            </p>
          </div>
        </div>

        {/* Form Area */}
        <div className="flex flex-col gap-4 mt-1">
          {/* Reason Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pending_reason"
              className="text-[13px] font-medium text-[#454652]"
            >
              Reason for Pending Status
            </label>
            <div className="relative">
              <select
                id="pending_reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="m3-select appearance-none w-full h-[54px] bg-white border border-[#767683] rounded-lg px-4 text-[15px] text-[#1a1c1c] focus:border-[#000666] focus:outline-none transition-colors shadow-xs"
              >
                <option value="customer_unavailable">Customer unavailable</option>
                <option value="address_not_found">Address not found / Invalid</option>
                <option value="promise_to_pay">Promise to pay (Verifying)</option>
                <option value="disputed_amount">Disputed amount</option>
                <option value="safety_concern">Field safety concern</option>
                <option value="other">Other (Explain below)</option>
              </select>
            </div>
          </div>

          {/* Comment Textbox */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pending_comment"
              className="text-[13px] font-medium text-[#454652]"
            >
              Additional Comments (Required)
            </label>
            <textarea
              id="pending_comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Provide details regarding the pending status..."
              className="w-full bg-white border border-[#767683] rounded-lg p-3.5 text-[15px] text-[#1a1c1c] focus:border-[#000666] focus:outline-none transition-colors resize-y min-h-[120px] shadow-xs"
            />
            {errorMessage && (
              <p className="text-[12px] text-[#ba1a1a] font-medium">{errorMessage}</p>
            )}
          </div>

          {/* Attach Evidence */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-[#454652]">
              Attach Evidence (Optional)
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-[54px] border-2 border-dashed border-[#c6c5d4] hover:border-[#000666] rounded-xl flex items-center justify-center gap-2 text-[#000666] bg-white hover:bg-[#e0e0ff]/20 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                add_a_photo
              </span>
              <span className="text-[14px] font-medium">Add Photo</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />

            {evidencePhotos.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pt-2">
                {evidencePhotos.map((img, idx) => (
                  <div
                    key={idx}
                    className="w-16 h-16 rounded-lg bg-[#e2e2e2] overflow-hidden border border-[#c6c5d4] shrink-0 relative"
                  >
                    <img
                      src={img}
                      alt="Uploaded proof"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Fixed Action Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#f9f9f9] border-t border-[#e2e2e2] p-4 z-40 flex flex-col gap-2.5 shadow-lg max-w-md md:max-w-xl mx-auto">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSave}
          className="w-full h-[56px] bg-[#ba1a1a] text-white rounded-full flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer font-bold uppercase tracking-wider text-[14px] disabled:opacity-75"
        >
          <span className="material-symbols-outlined icon-fill text-[20px]">
            pause_circle
          </span>
          <span>{isSubmitting ? 'Saving Status...' : 'Save as Pending'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('task_details')}
          className="w-full h-[48px] bg-transparent border-2 border-[#767683] text-[#1a1c1c] rounded-full flex items-center justify-center text-[14px] font-medium hover:bg-[#e2e2e2] active:scale-[0.98] transition-all cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
