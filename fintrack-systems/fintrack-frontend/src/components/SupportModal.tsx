import React, { useState } from 'react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSent(true);
    setTimeout(() => {
      setTicketSent(false);
      setTicketSubject('');
      setTicketMessage('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-900">
            <span className="material-symbols-outlined text-[#0058be]">help</span>
            <h3 className="text-lg font-bold">FinTrack Operational Support</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            ✕
          </button>
        </div>

        {ticketSent ? (
          <div className="py-8 text-center text-[#009668] font-bold">
            ✓ Support request transmitted. Priority incident token #TK-9941 generated.
          </div>
        ) : (
          <div className="mt-4 space-y-4 text-xs">
            <div className="bg-[#f2f4f6] p-3.5 rounded-xl border border-gray-200">
              <p className="font-bold text-gray-800">24/7 Central Operations Dispatch Support</p>
              <p className="text-gray-600 mt-1">
                Emergency Radio Hotline: <span className="font-data-mono font-bold text-[#0058be]">+1 (800) 555-FINTRACK</span>
              </p>
              <p className="text-gray-600">Satellite Gateway Status: <span className="text-[#009668] font-bold">ONLINE (99.8%)</span></p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Issue Topic</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="e.g. GPS Telemetry delay in South Region"
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Details &amp; Vehicle / Task IDs</label>
                <textarea
                  rows={3}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe the operational anomaly..."
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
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
                  Transmit Ticket
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
