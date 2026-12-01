// src/components/settings/PrivacySection.tsx
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FaLock, FaGlobe, FaShieldAlt } from 'react-icons/fa';
import { userApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface PrivacySectionProps {
  profile: {
    username: string;
    isPrivate?: boolean;
  };
}

export default function PrivacySection({ profile }: PrivacySectionProps) {
  const [isPrivate, setIsPrivate] = useState(Boolean(profile.isPrivate));
  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    setIsPrivate(Boolean(profile.isPrivate));
  }, [profile.isPrivate]);

  const privacyMutation = useMutation({
    mutationFn: (nextPrivate: boolean) => userApi.updateProfile({ isPrivate: nextPrivate }),
    onSuccess: (_res, nextPrivate) => {
      setIsPrivate(nextPrivate);
      updateUser({ isPrivate: nextPrivate });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success(nextPrivate ? 'Account set to Private' : 'Account set to Public');
    },
    onError: () => {
      toast.error('Failed to update privacy setting');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Privacy</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Control who can view your profile and videos.
        </p>
      </div>

      {/* Private Account Toggle */}
      <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-black/40 border border-vibe-border">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-vibe-card border border-vibe-border mt-0.5">
            {isPrivate ? (
              <FaLock className="text-primary text-base" />
            ) : (
              <FaGlobe className="text-cyan-400 text-base" />
            )}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Private account</p>
            <p className="text-gray-400 text-xs mt-1 leading-relaxed max-w-md">
              {isPrivate
                ? 'Only approved followers can view your videos and liked content. Your username and avatar remain visible.'
                : 'Anyone on Vibe can discover your profile and watch your public videos.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={privacyMutation.isPending}
          onClick={() => privacyMutation.mutate(!isPrivate)}
          className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${
            isPrivate ? 'bg-primary' : 'bg-gray-700'
          } disabled:opacity-50`}
          aria-label="Toggle private account"
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white transition-transform transform ${
              isPrivate ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Info box */}
      <div className="p-4 rounded-xl bg-black/30 border border-vibe-border/60 flex items-start gap-3">
        <FaShieldAlt className="text-gray-400 text-base mt-0.5 flex-shrink-0" />
        <div className="text-xs text-gray-400 space-y-1 leading-relaxed">
          <p className="text-gray-200 font-semibold">Per-video privacy</p>
          <p>
            You can also set individual videos to <span className="text-white">Public</span>,{' '}
            <span className="text-white">Followers only</span>, or{' '}
            <span className="text-white">Private</span> directly from your Profile video modal.
          </p>
        </div>
      </div>
    </div>
  );
}
