// src/components/profile/EditProfileModal.tsx
import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FaTimes, FaCamera, FaLock, FaGlobe } from 'react-icons/fa';
import { userApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import { ProfileUser, getAvatarUrl } from './types';
import toast from 'react-hot-toast';

interface EditProfileModalProps {
  profile: ProfileUser;
  onClose: () => void;
}

export default function EditProfileModal({ profile, onClose }: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [isPrivate, setIsPrivate] = useState(Boolean(profile.isPrivate));
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      let latestAvatarUrl = profile.avatarUrl || undefined;
      if (avatarFile) {
        const res = await userApi.updateAvatar(avatarFile);
        latestAvatarUrl = res.data?.data?.avatarUrl ?? latestAvatarUrl;
      }
      const res = await userApi.updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        isPrivate,
      });
      return { updated: res.data?.data, avatarUrl: latestAvatarUrl };
    },
    onSuccess: ({ updated, avatarUrl }) => {
      updateUser({
        displayName: updated?.displayName ?? displayName.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
      });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success('Profile updated');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error('Display name is required');
      return;
    }
    saveMutation.mutate();
  };

  const currentAvatar = avatarPreview || getAvatarUrl(profile.avatarUrl, profile.displayName, 200);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-vibe-card border border-vibe-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-vibe-border">
          <h2 className="text-white font-bold text-lg">Edit profile</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 transition-colors"
            aria-label="Close edit profile"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Avatar picker */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative group"
            >
              <img
                src={currentAvatar}
                alt={profile.username}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getAvatarUrl(null, profile.displayName, 200);
                }}
                className="w-24 h-24 rounded-full object-cover border-2 border-vibe-border group-hover:opacity-80 transition-opacity"
              />
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <FaCamera className="text-white text-xl" />
              </div>
              <span className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full border-2 border-vibe-card">
                <FaCamera className="text-xs" />
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="text-xs text-gray-400">Tap photo to change avatar</span>
          </div>

          {/* Display name */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              placeholder="Your display name"
              className="input-field py-2.5"
            />
            <p className="text-[11px] text-gray-500 mt-1 text-right">{displayName.length}/50</p>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Add a bio to your profile..."
              className="input-field py-2.5 resize-none"
            />
            <p className="text-[11px] text-gray-500 mt-1 text-right">{bio.length}/300</p>
          </div>

          {/* Account privacy toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-vibe-border">
            <div className="flex items-center gap-3">
              {isPrivate ? (
                <FaLock className="text-primary text-base" />
              ) : (
                <FaGlobe className="text-gray-400 text-base" />
              )}
              <div>
                <p className="text-white text-sm font-semibold">Private account</p>
                <p className="text-gray-500 text-xs">
                  {isPrivate
                    ? 'Only approved followers can see your videos'
                    : 'Anyone can view your public videos'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                isPrivate ? 'bg-primary' : 'bg-gray-700'
              }`}
              aria-label="Toggle private account"
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform transform ${
                  isPrivate ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-vibe-border text-gray-300 font-semibold text-sm hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="flex-1 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
