// src/components/profile/ProfilePage.tsx
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { userApi, videoApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import { Loading } from '../common/Loading';
import ProfileHeader from './ProfileHeader';
import ProfileVideoGrid, { ProfileTab } from './ProfileVideoGrid';
import EditProfileModal from './EditProfileModal';
import FollowListModal from './FollowListModal';
import ProfileVideoModal from './ProfileVideoModal';
import { ProfileUser, ProfileVideo } from './types';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [activeTab, setActiveTab] = useState<ProfileTab>('videos');
  const [showEditModal, setShowEditModal] = useState(false);
  const [followModalTab, setFollowModalTab] = useState<'followers' | 'following' | null>(null);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(null);

  const { user: currentUser, isAuthenticated } = useAuthStore();
  const isOwnProfile = Boolean(currentUser?.username && currentUser.username === username);

  const { data: profile, isLoading: profileLoading } = useQuery<ProfileUser>({
    queryKey: ['profile', username],
    queryFn: () => userApi.getProfile(username!).then((r) => r.data.data),
    enabled: !!username,
  });

  const { data: userVideosData, isLoading: videosLoading } = useQuery({
    queryKey: ['user-videos', profile?.id],
    queryFn: () => videoApi.getUserVideos(profile!.id).then((r) => r.data.data),
    enabled: !!profile?.id,
  });

  const { data: likedVideosData, isLoading: likedLoading } = useQuery({
    queryKey: ['user-liked-videos', profile?.id],
    queryFn: () => videoApi.getUserLikedVideos(profile!.id).then((r) => r.data.data),
    enabled: !!profile?.id && activeTab === 'liked',
  });

  if (profileLoading) return <Loading fullScreen />;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3 p-6">
        <p className="text-lg font-semibold text-white">User not found</p>
        <p className="text-sm text-gray-500">@{username} does not exist or may have been removed.</p>
        <Link to="/" className="btn-primary text-sm mt-2">
          Back to For You
        </Link>
      </div>
    );
  }

  const allUserVideos: ProfileVideo[] = userVideosData?.videos ?? [];
  const likedVideos: ProfileVideo[] = likedVideosData?.videos ?? [];

  const displayedVideos: ProfileVideo[] =
    activeTab === 'liked'
      ? likedVideos
      : activeTab === 'private'
      ? allUserVideos.filter((v) => v.privacyLevel && v.privacyLevel !== 'PUBLIC')
      : isOwnProfile
      ? allUserVideos.filter((v) => !v.privacyLevel || v.privacyLevel === 'PUBLIC')
      : allUserVideos;

  const gridLoading = activeTab === 'liked' ? likedLoading : videosLoading;

  return (
    <div className="h-full overflow-y-auto bg-black">
      <div className="max-w-4xl mx-auto">
        <ProfileHeader
          profile={profile}
          isOwnProfile={isOwnProfile}
          isAuthenticated={isAuthenticated}
          onEditProfile={() => setShowEditModal(true)}
          onOpenFollowModal={(tab) => setFollowModalTab(tab)}
          onJumpToLiked={() => setActiveTab('liked')}
        />

        <ProfileVideoGrid
          activeTab={activeTab}
          onTabChange={setActiveTab}
          videos={displayedVideos}
          isLoading={gridLoading}
          isOwnProfile={isOwnProfile}
          onSelectVideo={(idx) => setSelectedVideoIndex(idx)}
        />
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && isOwnProfile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {/* Followers / Following Modal */}
      {followModalTab && (
        <FollowListModal
          userId={profile.id}
          username={profile.username}
          initialTab={followModalTab}
          followersCount={profile.followersCount}
          followingCount={profile.followingCount}
          onClose={() => setFollowModalTab(null)}
        />
      )}

      {/* Video Player & Management Modal */}
      {selectedVideoIndex !== null && displayedVideos[selectedVideoIndex] && (
        <ProfileVideoModal
          videos={displayedVideos}
          initialIndex={selectedVideoIndex}
          profile={profile}
          isOwnProfile={isOwnProfile}
          onClose={() => setSelectedVideoIndex(null)}
        />
      )}
    </div>
  );
}
