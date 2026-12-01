// src/components/profile/ProfileVideoGrid.tsx
import { Link } from 'react-router-dom';
import { FaPlay, FaHeart, FaLock, FaTh, FaPlus } from 'react-icons/fa';
import { formatCount } from '../../utils/formatters';
import { Loading } from '../common/Loading';
import { ProfileVideo } from './types';

export type ProfileTab = 'videos' | 'liked' | 'private';

interface ProfileVideoGridProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  videos: ProfileVideo[];
  isLoading: boolean;
  isOwnProfile: boolean;
  onSelectVideo: (index: number) => void;
}

export default function ProfileVideoGrid({
  activeTab,
  onTabChange,
  videos,
  isLoading,
  isOwnProfile,
  onSelectVideo,
}: ProfileVideoGridProps) {
  return (
    <div>
      {/* Tab bar */}
      <div className="flex border-b border-vibe-border sticky top-0 bg-black/95 backdrop-blur-sm z-10">
        <button
          onClick={() => onTabChange('videos')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            activeTab === 'videos'
              ? 'text-white border-b-2 border-white'
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <FaTh className="text-sm" />
          <span>Videos</span>
        </button>

        <button
          onClick={() => onTabChange('liked')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            activeTab === 'liked'
              ? 'text-white border-b-2 border-white'
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <FaHeart className="text-sm" />
          <span>Liked</span>
        </button>

        {isOwnProfile && (
          <button
            onClick={() => onTabChange('private')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              activeTab === 'private'
                ? 'text-white border-b-2 border-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <FaLock className="text-xs" />
            <span>Private</span>
          </button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loading />
        </div>
      ) : videos.length === 0 ? (
        <div className="py-20 px-4 text-center text-gray-500 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-vibe-card border border-vibe-border flex items-center justify-center mb-3">
            {activeTab === 'liked' ? (
              <FaHeart className="text-2xl opacity-40" />
            ) : activeTab === 'private' ? (
              <FaLock className="text-2xl opacity-40" />
            ) : (
              <FaPlay className="text-2xl opacity-40 ml-0.5" />
            )}
          </div>
          <p className="text-white font-semibold mb-1">
            {activeTab === 'videos'
              ? 'No videos yet'
              : activeTab === 'liked'
              ? 'No liked videos'
              : 'No private videos'}
          </p>
          <p className="text-xs text-gray-500 max-w-xs mb-4">
            {activeTab === 'videos' && isOwnProfile
              ? 'Upload your first short video to share with the Vibe community.'
              : activeTab === 'liked'
              ? 'Videos liked by this account will appear here.'
              : 'Private or followers-only videos will appear here.'}
          </p>
          {activeTab === 'videos' && isOwnProfile && (
            <Link
              to="/upload"
              className="btn-primary text-sm inline-flex items-center gap-2"
            >
              <FaPlus className="text-xs" /> Upload video
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-4 gap-0.5 bg-black pb-20 md:pb-6">
          {videos.map((video, idx) => (
            <button
              key={video.id}
              onClick={() => onSelectVideo(idx)}
              className="relative bg-vibe-card overflow-hidden group text-left"
              style={{ aspectRatio: '9/16' }}
            >
              {video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <video
                  src={video.videoUrl}
                  muted
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              )}

              {/* Hover gradient & play icon */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <FaPlay className="text-white text-2xl drop-shadow" />
              </div>

              {/* Privacy badge */}
              {video.privacyLevel && video.privacyLevel !== 'PUBLIC' && (
                <div className="absolute top-2 right-2 bg-black/70 text-white p-1.5 rounded-full">
                  <FaLock className="text-[10px]" />
                </div>
              )}

              {/* Bottom stats */}
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-center justify-between text-white text-xs">
                <span className="flex items-center gap-1 drop-shadow">
                  <FaPlay className="text-[9px]" />
                  {formatCount(video.viewsCount)}
                </span>
                <span className="flex items-center gap-1 drop-shadow text-gray-200">
                  <FaHeart className="text-[9px]" />
                  {formatCount(video.likesCount)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
