// src/components/settings/ProfileEditSection.tsx
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FaCamera, FaCheck } from 'react-icons/fa';
import { userApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import { getAvatarUrl } from '../profile/types';
import toast from 'react-hot-toast';

interface ProfileEditSectionProps {
  profile: {
    username: string;
    email?: string;
    displayName: string;
    bio?: string | null;
    avatarUrl?: string | null;
  };
}

export default function ProfileEditSection({ profile }: ProfileEditSectionProps) {
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    setDisplayName(profile.displayName || '');
    setBio(profile.bio || '');
  }, [profile]);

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
        const avatarRes = await userApi.updateAvatar(avatarFile);
        latestAvatarUrl = avatarRes.data?.data?.avatarUrl ?? latestAvatarUrl;
      }
      const res = await userApi.updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
      });
      return { updated: res.data?.data, avatarUrl: latestAvatarUrl };
    },
    onSuccess: ({ updated, avatarUrl }) => {
      updateUser({
        displayName: updated?.displayName ?? displayName.trim(),
        bio: updated?.bio ?? bio.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
      });
      setAvatarFile(null);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success('Profile updated!');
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

  const currentAvatar = avatarPreview || getAvatarUrl(profile.avatarUrl, displayName, 200);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Edit Profile</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Update how your profile appears across Vibe.
        </p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-5 p-4 rounded-xl bg-black/40 border border-vibe-border">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative group flex-shrink-0"
        >
          <img
            src={currentAvatar}
            alt={profile.username}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getAvatarUrl(null, displayName, 200);
            }}
            className="w-20 h-20 rounded-full object-cover border-2 border-vibe-border group-hover:opacity-80 transition-opacity"
          />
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
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-white">Profile photo</p>
          <p className="text-xs text-gray-400">JPG, PNG or WebP. Max 5 MB.</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-semibold text-primary hover:underline"
          >
            {avatarFile ? 'Change selected photo' : 'Upload new photo'}
          </button>
        </div>
      </div>

      {/* Username (read-only) */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Username
        </label>
        <input
          type="text"
          value={`@${profile.username}`}
          disabled
          className="w-full bg-black/40 border border-vibe-border rounded-lg px-4 py-2.5 text-gray-400 text-sm cursor-not-allowed"
        />
      </div>

      {/* Display name */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Display Name
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={50}
          required
          placeholder="Your display name"
          className="input-field py-2.5"
        />
        <p className="text-[11px] text-gray-500 text-right mt-1">{displayName.length}/50</p>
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
          rows={4}
          placeholder="Tell people about yourself..."
          className="input-field py-2.5 resize-none"
        />
        <p className="text-[11px] text-gray-500 text-right mt-1">{bio.length}/300</p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2 border-t border-vibe-border">
        <button
          type="button"
          onClick={() => navigate(`/profile/${profile.username}`)}
          className="btn-outline py-2 px-5 text-sm"
        >
          Back to profile
        </button>
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="btn-primary py-2 px-6 text-sm inline-flex items-center gap-2 disabled:opacity-50"
        >
          <FaCheck className="text-xs" />
          {saveMutation.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
