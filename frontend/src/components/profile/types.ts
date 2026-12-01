// src/components/profile/types.ts
export interface ProfileUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
  isVerified?: boolean;
  isPrivate?: boolean;
  isFollowing?: boolean;
  isBlocked?: boolean;
  followersCount: number;
  followingCount: number;
  likesCount: number;
  videosCount?: number;
  createdAt?: string;
}

export interface ProfileVideo {
  id: string;
  title: string;
  description?: string | null;
  videoUrl: string;
  thumbnailUrl?: string | null;
  duration?: number | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount?: number;
  privacyLevel?: 'PUBLIC' | 'FOLLOWERS' | 'PRIVATE';
  allowComments?: boolean;
  isLiked?: boolean;
  createdAt?: string;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string | null;
    isVerified?: boolean;
  };
}

export function getAvatarUrl(
  avatarUrl: string | null | undefined,
  name: string,
  size = 160
): string {
  if (avatarUrl && avatarUrl.trim().length > 0) return avatarUrl;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'V')}&size=${size}&background=FE2C55&color=fff`;
}
