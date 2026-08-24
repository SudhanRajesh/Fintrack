import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface UserManagementViewProps {
  users: User[];
  campaigns: string[];
  onAddUser: (user: User) => void;
  onToggleUserActive: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateUser: (user: User) => Promise<void>;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  users,
  campaigns,
  onAddUser,
  onToggleUserActive,
  onDeleteUser,
  onUpdateUser
}) => {
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New user form state
  const [newUserForm, setNewUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    campaign: campaigns[0] || '',
    role: 'Field Agent' as UserRole,
    employeeId: `EMP-0${Math.floor(100 + Math.random() * 900)}`,
    lastLocation: 'Chicago, IL'
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && u.isActive) ||
      (statusFilter === 'Inactive' && !u.isActive);
    return matchesRole && matchesStatus;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.firstName || !newUserForm.email || !newUserForm.campaign || !newUserForm.password) return;

    const initials = `${newUserForm.firstName[0]}${newUserForm.lastName ? newUserForm.lastName[0] : ''}`.toUpperCase();
    const newUser: User = {
      id: `u-${Date.now()}`,
      employeeId: newUserForm.employeeId,
      name: `${newUserForm.firstName} ${newUserForm.lastName}`.trim(),
      email: newUserForm.email,
      password: newUserForm.password,
      campaign: newUserForm.campaign,
      role: newUserForm.role,
      isActive: true,
      tasksCount: 0,
      lastLocation: newUserForm.lastLocation,
      avatarInitials: initials || 'AG',
      speedKmh: 0,
      statusType: 'Active'
    };

    onAddUser(newUser);
    setShowAddModal(false);
    showToast(`User ${newUser.name} added to roster!`);
    setNewUserForm({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      campaign: campaigns[0] || '',
      role: 'Field Agent',
      employeeId: `EMP-0${Math.floor(100 + Math.random() * 900)}`,
      lastLocation: 'Chicago, IL'
    });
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
          <h2 className="text-[32px] font-bold text-[#191c1e] tracking-tight">User Management</h2>
          <p className="text-[15px] text-[#45464d] mt-1">
            Manage field personnel, regional managers, and system roles.
          </p>
        </div>
        <div className="flex gap-3 items-center">
          {/* Role Filter */}
          <div className="flex items-center gap-2 bg-white px-3 py-2 border border-[#c6c6cd] rounded-lg text-xs card-shadow">
            <span className="material-symbols-outlined text-sm text-gray-500">filter_list</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="outline-none bg-transparent font-semibold text-gray-800"
            >
              <option value="All">All Roles</option>
              <option value="Field Agent">Field Agent</option>
              <option value="Regional Manager">Regional Manager</option>
              <option value="Analyst">Analyst</option>
              <option value="Administrator">Administrator</option>
            </select>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 hover:bg-[#0058be] transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">person_add</span>
            + Add New User
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#c6c6cd] rounded-xl overflow-hidden card-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f7f9fb] border-b border-[#e0e3e5] text-[11px] font-bold text-[#45464d] uppercase tracking-wider">
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Employee ID</th>
                <th className="p-4">Status</th>
                <th className="p-4">Tasks</th>
                <th className="p-4">Last Location</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13.5px]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    No users matching your current filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#f7f9fb] transition-colors">
                    {/* User info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img
                            alt={u.name}
                            src={u.avatar}
                            className="w-10 h-10 rounded-full object-cover border border-gray-300 shadow-xs"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#131b2e] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                            {u.avatarInitials || 'JD'}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-[#191c1e]">{u.name}</p>
                          <p className="text-[12px] text-gray-500 font-data-mono">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="p-4">
                      <span className="font-medium text-gray-800">{u.role}</span>
                    </td>

                    {/* Employee ID */}
                    <td className="p-4 font-data-mono font-semibold text-gray-700">
                      {u.employeeId}
                    </td>

                    {/* Status Toggle Switch */}
                    <td className="p-4">
                      <button
                        onClick={() => {
                          onToggleUserActive(u.id);
                          showToast(`User ${u.name} is now ${!u.isActive ? 'Active' : 'Inactive'}.`);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          u.isActive ? 'bg-[#2170e4]' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            u.isActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </td>

                    {/* Tasks Count */}
                    <td className="p-4 font-data-mono font-bold text-[#191c1e]">
                      {u.tasksCount}
                    </td>

                    {/* Last Location */}
                    <td className="p-4 text-gray-600 flex items-center gap-1.5 mt-2">
                      <span className="material-symbols-outlined text-[16px] text-gray-400">
                        location_on
                      </span>
                      <span>{u.lastLocation}</span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => setEditingUser(u)}
                        className="p-1.5 text-gray-500 hover:text-[#0058be] hover:bg-gray-100 rounded transition-colors"
                        title="Edit User"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button
                        onClick={() => {
                          onDeleteUser(u.id);
                          showToast(`Removed user ${u.name}`);
                        }}
                        className="p-1.5 text-gray-500 hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-colors"
                        title="Delete User"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 my-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-[#f7f9fb]">
              <h3 className="text-lg font-bold text-gray-900">Add New System User</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.firstName}
                    onChange={(e) => setNewUserForm({ ...newUserForm, firstName: e.target.value })}
                    placeholder="John"
                    className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.lastName}
                    onChange={(e) => setNewUserForm({ ...newUserForm, lastName: e.target.value })}
                    placeholder="Doe"
                    className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Corporate Email *</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="j.doe@grs.com"
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Login Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">System Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) =>
                      setNewUserForm({ ...newUserForm, role: e.target.value as UserRole })
                    }
                    className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                  >
                    <option value="Field Agent">Field Agent</option>
                    <option value="Regional Manager">Regional Manager</option>
                    <option value="Analyst">Analyst</option>
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={newUserForm.employeeId}
                    onChange={(e) => setNewUserForm({ ...newUserForm, employeeId: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 font-data-mono outline-none focus:ring-2 focus:ring-[#2170e4]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Assigned Territory / Base</label>
                <input
                  type="text"
                  value={newUserForm.lastLocation}
                  onChange={(e) => setNewUserForm({ ...newUserForm, lastLocation: e.target.value })}
                  placeholder="Chicago, IL"
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Campaign *</label>
                <select
                  required
                  value={newUserForm.campaign}
                  onChange={(e) => setNewUserForm({ ...newUserForm, campaign: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#2170e4]"
                >
                  <option value="" disabled>Select campaign</option>
                  {campaigns.map((campaign) => <option key={campaign} value={campaign}>{campaign}</option>)}
                </select>
              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2170e4] text-white rounded-lg font-bold hover:bg-[#0058be]"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Edit User: {editingUser.name}</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={editingUser.employeeId}
                    onChange={(e) => setEditingUser({ ...editingUser, employeeId: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2 font-data-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Campaign</label>
                  <select
                    value={editingUser.campaign}
                    onChange={(e) => setEditingUser({ ...editingUser, campaign: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                  >
                    {campaigns.map((campaign) => <option key={campaign} value={campaign}>{campaign}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, role: e.target.value as UserRole })
                  }
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                >
                  <option value="Field Agent">Field Agent</option>
                  <option value="Regional Manager">Regional Manager</option>
                  <option value="Analyst">Analyst</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Base Location</label>
                <input
                  type="text"
                  value={editingUser.lastLocation}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, lastLocation: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 border rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await onUpdateUser(editingUser);
                    setEditingUser(null);
                    showToast(`Updated user ${editingUser.name}`);
                  } catch {
                    showToast('Unable to update user. Please check the entered details.');
                  }
                }}
                className="px-4 py-2 bg-[#2170e4] text-white rounded-lg text-xs font-bold hover:bg-[#0058be]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
