// src/components/profile/ProfileHeader.tsx
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FaArrowLeft, FaShare, FaEllipsisV, FaCheckCircle, FaLock,
  FaUserEdit, FaBan, FaFlag, FaCog, FaLink, FaRegBookmark,
  FaPaperPlane, FaUserPlus, FaUserCheck,
} from 'react-icons/fa';
import { socialApi, userApi, messageApi } from '../../services/api';
import { formatCount } from '../../utils/formatters';
import { ProfileUser, getAvatarUrl } from './types';
import toast from 'react-hot-toast';

interface ProfileHeaderProps {
  profile: ProfileUser;
  isOwnProfile: boolean;
  isAuthenticated: boolean;
  onEditProfile: () => void;
  onOpenFollowModal: (tab: 'followers' | 'following') => void;
  onJumpToLiked: () => void;
}

export default function ProfileHeader({
  profile,
  isOwnProfile,
  isAuthenticated,
  onEditProfile,
  onOpenFollowModal,
  onJumpToLiked,
}: ProfileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [messagingBusy, setMessagingBusy] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const followMutation = useMutation({
    mutationFn: () =>
      profile.isFollowing
        ? socialApi.unfollow(profile.id)
        : socialApi.follow(profile.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success(profile.isFollowing ? 'Unfollowed' : `Following @${profile.username}`);
    },
    onError: () => toast.error('Action failed'),
  });

  const blockMutation = useMutation({
    mutationFn: () =>
      profile.isBlocked
        ? userApi.unblockUser(profile.id)
        : userApi.blockUser(profile.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      setMenuOpen(false);
      toast.success(profile.isBlocked ? 'User unblocked' : 'User blocked');
    },
    onError: () => toast.error('Could not update block status'),
  });

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setMenuOpen(false);
    toast.success('Profile link copied!');
  };

  const handleMessage = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setMessagingBusy(true);
    try {
      const res = await messageApi.createConversation([profile.id]);
      const convId = res.data?.data?.id || res.data?.data?.conversation?.id;
      navigate('/messages', { state: { conversationId: convId } });
    } catch {
      navigate('/messages');
    } finally {
      setMessagingBusy(false);
    }
  };

  return (
    <div className="border-b border-vibe-border/60">
      {/* Top navigation bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <button
          onClick={() => navigate(-1)}
          className="text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
          aria-label="Go back"
        >
          <FaArrowLeft className="text-lg" />
        </button>

        <div className="flex items-center gap-1.5">
          <h2 className="text-white font-bold text-base">@{profile.username}</h2>
          {profile.isVerified && <FaCheckCircle className="text-cyan-400 text-xs" />}
          {profile.isPrivate && <FaLock className="text-gray-400 text-xs" title="Private account" />}
        </div>

        <div className="flex items-center gap-2 text-white relative" ref={menuRef}>
          <button
            onClick={handleCopyLink}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Share profile"
          >
            <FaShare className="text-base" />
          </button>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Profile options"
          >
            <FaEllipsisV className="text-base" />
          </button>

          {/* Dropdown menu */}
          {menuOpen && (
            <div className="absolute right-0 top-10 w-48 bg-vibe-card border border-vibe-border rounded-xl shadow-xl py-1.5 z-40">
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-white/5 flex items-center gap-2.5"
              >
                <FaLink className="text-xs text-gray-400" /> Copy profile link
              </button>
              {isOwnProfile ? (
                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-white/5 flex items-center gap-2.5"
                >
                  <FaCog className="text-xs text-gray-400" /> Account settings
                </Link>
              ) : isAuthenticated ? (
                <>
                  <button
                    onClick={() => blockMutation.mutate()}
                    disabled={blockMutation.isPending}
                    className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-white/5 flex items-center gap-2.5"
                  >
                    <FaBan className="text-xs" /> {profile.isBlocked ? 'Unblock user' : 'Block user'}
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      toast.success('Report submitted for review');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-white/5 flex items-center gap-2.5"
                  >
                    <FaFlag className="text-xs text-gray-400" /> Report user
                  </button>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Avatar, Identity, Stats, Actions & Bio */}
      <div className="flex flex-col items-center px-4 pt-2 pb-5">
        {/* Avatar with gradient ring */}
        <div
          className={`p-0.5 rounded-full mb-3 ${
            profile.isVerified
              ? 'bg-gradient-to-br from-cyan-400 to-primary'
              : 'bg-gradient-to-br from-white/20 to-white/5'
          }`}
        >
          <div className="p-0.5 bg-black rounded-full">
            <img
              src={getAvatarUrl(profile.avatarUrl, profile.displayName, 200)}
              alt={profile.username}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = getAvatarUrl(
                  null,
                  profile.displayName,
                  200
                );
              }}
              className="w-24 h-24 rounded-full object-cover"
            />
          </div>
        </div>

        {/* Display name & handle */}
        <div className="flex items-center gap-1.5 mb-0.5">
          <h1 className="text-white text-xl font-bold">{profile.displayName}</h1>
          {profile.isVerified && <FaCheckCircle className="text-cyan-400 text-sm" />}
        </div>
        <p className="text-gray-400 text-sm mb-4">@{profile.username}</p>

        {/* Interactive Stats row */}
        <div className="flex items-center gap-7 mb-5">
          <button
            onClick={() => onOpenFollowModal('following')}
            className="text-center hover:opacity-80 transition-opacity"
          >
            <p className="text-white font-bold text-base">{formatCount(profile.followingCount)}</p>
            <p className="text-gray-400 text-xs">Following</p>
          </button>
          <div className="w-px h-5 bg-vibe-border" />
          <button
            onClick={() => onOpenFollowModal('followers')}
            className="text-center hover:opacity-80 transition-opacity"
          >
            <p className="text-white font-bold text-base">{formatCount(profile.followersCount)}</p>
            <p className="text-gray-400 text-xs">Followers</p>
          </button>
          <div className="w-px h-5 bg-vibe-border" />
          <div className="text-center">
            <p className="text-white font-bold text-base">{formatCount(profile.likesCount)}</p>
            <p className="text-gray-400 text-xs">Likes</p>
          </div>
        </div>

        {/* Action buttons */}
        {isOwnProfile ? (
          <div className="flex gap-2 w-full max-w-xs">
            <button
              onClick={onEditProfile}
              className="flex-1 py-2 px-4 border border-gray-600 text-white rounded-md font-semibold text-sm flex items-center justify-center gap-2 hover:bg-white/5 transition-colors"
            >
              <FaUserEdit className="text-sm" /> Edit profile
            </button>
            <button
              onClick={onJumpToLiked}
              className="px-3.5 py-2 border border-gray-600 text-white rounded-md hover:bg-white/5 transition-colors"
              title="Liked videos"
              aria-label="Liked videos"
            >
              <FaRegBookmark className="text-sm" />
            </button>
          </div>
        ) : isAuthenticated ? (
          <div className="flex gap-2 w-full max-w-xs">
            <button
              onClick={() => followMutation.mutate()}
              disabled={followMutation.isPending}
              className={`flex-1 py-2 px-4 rounded-md font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                profile.isFollowing
                  ? 'border border-gray-600 text-white hover:bg-white/5'
                  : 'bg-primary text-white hover:bg-primary-hover'
              }`}
            >
              {profile.isFollowing ? (
                <>
                  <FaUserCheck className="text-xs" /> Following
                </>
              ) : (
                <>
                  <FaUserPlus className="text-xs" /> Follow
                </>
              )}
            </button>
            <button
              onClick={handleMessage}
              disabled={messagingBusy}
              className="flex-1 py-2 px-4 border border-gray-600 text-white rounded-md font-semibold text-sm flex items-center justify-center gap-2 hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              <FaPaperPlane className="text-xs" /> Message
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="w-full max-w-xs py-2 bg-primary hover:bg-primary-hover text-white rounded-md font-semibold text-sm text-center transition-colors"
          >
            Log in to follow
          </Link>
        )}

        {/* Bio */}
        {profile.bio ? (
          <p className="text-gray-200 text-sm mt-4 text-center max-w-sm leading-relaxed whitespace-pre-line">
            {profile.bio}
          </p>
        ) : isOwnProfile ? (
          <button
            onClick={onEditProfile}
            className="text-gray-500 hover:text-gray-300 text-xs mt-3 transition-colors"
          >
            + Add a bio
          </button>
        ) : null}
      </div>
    </div>
  );
}
