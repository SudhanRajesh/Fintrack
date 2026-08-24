import React, { useState } from 'react';
import { Campaign } from '../types';

interface CampaignManagementViewProps {
  campaigns: Campaign[];
  onAddCampaign: (campaign: Campaign) => void;
}

export const CampaignManagementView: React.FC<CampaignManagementViewProps> = ({
  campaigns,
  onAddCampaign
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    onAddCampaign({
      id: `camp-${Date.now()}`,
      name: form.name.trim(),
      description: form.description.trim() || 'Campaign operations and assignments.',
      status: 'Active',
      efficiency: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    setForm({ name: '', description: '' });
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight">Campaigns</h2>
          <p className="text-[15px] text-[#45464d] mt-1">Organize collection and recovery work into operating campaigns.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 hover:bg-[#0058be] transition-colors shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Create Campaign
        </button>
      </div>

      <div className="bg-white border border-[#c6c6cd] rounded-xl overflow-hidden card-shadow">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#f7f9fb] border-b border-[#e0e3e5] text-[11px] font-bold text-[#45464d] uppercase tracking-wider">
              <th className="p-4">Campaign</th>
              <th className="p-4">Description</th>
              <th className="p-4">Efficiency</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-[13.5px]">
            {campaigns.map((campaign) => (
              <tr key={campaign.id} className="hover:bg-[#f7f9fb] transition-colors">
                <td className="p-4 font-bold text-[#191c1e]">{campaign.name}</td>
                <td className="p-4 text-gray-600">{campaign.description}</td>
                <td className="p-4 font-data-mono font-bold text-[#0058be]">{campaign.efficiency}%</td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcfce7] text-[#15803d]">
                    {campaign.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-[#f7f9fb]">
              <h3 className="text-lg font-bold text-gray-900">Create Campaign</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-700" aria-label="Close">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Campaign Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="e.g. Q4 Recovery Drive"
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Describe the work this campaign includes."
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>
              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#2170e4] text-white rounded-lg font-bold hover:bg-[#0058be]">Create Campaign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
