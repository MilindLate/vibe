// src/components/profile/FollowListModal.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FaTimes, FaSearch, FaCheckCircle } from 'react-icons/fa';
import { socialApi } from '../../services/api';
import { Loading } from '../common/Loading';
import { getAvatarUrl } from './types';

interface FollowListModalProps {
  userId: string;
  username: string;
  initialTab: 'followers' | 'following';
  followersCount: number;
  followingCount: number;
  onClose: () => void;
}

export default function FollowListModal({
  userId,
  username,
  initialTab,
  followersCount,
  followingCount,
  onClose,
}: FollowListModalProps) {
  const [tab, setTab] = useState<'followers' | 'following'>(initialTab);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['follow-list', userId, tab],
    queryFn: () =>
      (tab === 'followers'
        ? socialApi.getFollowers(userId, 1)
        : socialApi.getFollowing(userId, 1)
      ).then((r) => r.data.data),
  });

  const rawList: any[] =
    tab === 'followers' ? data?.followers ?? [] : data?.following ?? [];

  const filtered = rawList.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username?.toLowerCase().includes(q) ||
      u.displayName?.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-vibe-card border border-vibe-border rounded-2xl w-full max-w-md h-[70vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-vibe-border">
          <h2 className="text-white font-bold text-base">@{username}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1"
            aria-label="Close list"
          >
            <FaTimes />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-vibe-border">
          <button
            onClick={() => setTab('following')}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === 'following'
                ? 'text-white border-b-2 border-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Following ({followingCount})
          </button>
          <button
            onClick={() => setTab('followers')}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === 'followers'
                ? 'text-white border-b-2 border-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Followers ({followersCount})
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-vibe-border">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="w-full bg-black/50 border border-vibe-border rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-white/40"
            />
          </div>
        </div>

        {/* User list */}
        <div className="flex-1 overflow-y-auto divide-y divide-vibe-border/40">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <Loading />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500 text-sm">
              <p>{search ? 'No matching users' : `No ${tab} yet`}</p>
            </div>
          ) : (
            filtered.map((person) => (
              <Link
                key={person.id}
                to={`/profile/${person.username}`}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src={getAvatarUrl(person.avatarUrl, person.displayName, 96)}
                  alt={person.username}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = getAvatarUrl(null, person.displayName, 96);
                  }}
                  className="w-11 h-11 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white font-semibold text-sm truncate">
                      {person.displayName}
                    </span>
                    {person.isVerified && (
                      <FaCheckCircle className="text-cyan-400 text-xs flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-gray-400 text-xs truncate">@{person.username}</p>
                </div>
                <span className="text-xs text-gray-400 border border-vibe-border px-3 py-1 rounded-md hover:text-white">
                  View
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
