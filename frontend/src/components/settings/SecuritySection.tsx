// src/components/settings/SecuritySection.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { FaKey, FaEye, FaEyeSlash, FaSignOutAlt } from 'react-icons/fa';
import { userApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface SecuritySectionProps {
  email?: string;
}

export default function SecuritySection({ email }: SecuritySectionProps) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const passwordMutation = useMutation({
    mutationFn: () => userApi.changePassword(oldPassword, newPassword),
    onSuccess: () => {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    passwordMutation.mutate();
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold text-white">Security & Account</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Manage your password and active session.
        </p>
      </div>

      {email && (
        <div className="p-4 rounded-xl bg-black/40 border border-vibe-border flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Email</p>
            <p className="text-sm text-white mt-0.5">{email}</p>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
            Active
          </span>
        </div>
      )}

      {/* Change Password */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <FaKey className="text-primary text-xs" /> Change Password
          </h3>
          <button
            type="button"
            onClick={() => setShowPasswords((v) => !v)}
            className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
          >
            {showPasswords ? <FaEyeSlash /> : <FaEye />}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">Current Password</label>
          <input
            type={showPasswords ? 'text' : 'password'}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
            placeholder="Enter current password"
            className="input-field py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Min 8 characters"
              className="input-field py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Confirm New Password</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Re-enter new password"
              className="input-field py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={passwordMutation.isPending}
            className="btn-primary py-2 px-6 text-sm disabled:opacity-50"
          >
            {passwordMutation.isPending ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>

      {/* Sign out */}
      <div className="pt-6 border-t border-vibe-border flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-white">Sign out</p>
          <p className="text-xs text-gray-400">End your current session on this device.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/10 text-sm font-semibold flex items-center gap-2 transition-colors"
        >
          <FaSignOutAlt className="text-xs" /> Sign out
        </button>
      </div>
    </div>
  );
}
