// src/components/profile/ProfileVideoModal.tsx
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FaTimes, FaHeart, FaRegHeart, FaComment, FaShare, FaPaperPlane,
  FaVolumeMute, FaVolumeUp, FaPlay, FaChevronLeft, FaChevronRight,
  FaTrash, FaEdit, FaCheck, FaLock,
} from 'react-icons/fa';
import { videoApi, socialApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import { formatCount } from '../../utils/formatters';
import { ProfileVideo, ProfileUser, getAvatarUrl } from './types';
import toast from 'react-hot-toast';

interface ProfileVideoModalProps {
  videos: ProfileVideo[];
  initialIndex: number;
  profile: ProfileUser;
  isOwnProfile: boolean;
  onClose: () => void;
}

export default function ProfileVideoModal({
  videos,
  initialIndex,
  profile,
  isOwnProfile,
  onClose,
}: ProfileVideoModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const video = videos[index];
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isLiked, setIsLiked] = useState(Boolean(video?.isLiked));
  const [likeCount, setLikeCount] = useState(video?.likesCount ?? 0);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<any[]>([]);
  const [commentCount, setCommentCount] = useState(video?.commentsCount ?? 0);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(video?.title || '');
  const [editPrivacy, setEditPrivacy] = useState<'PUBLIC' | 'FOLLOWERS' | 'PRIVATE'>(
    video?.privacyLevel || 'PUBLIC'
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch full video details & comments when switching videos
  const { data: fullVideo } = useQuery({
    queryKey: ['video-detail', video?.id],
    queryFn: () => videoApi.getVideo(video.id).then((r) => r.data.data),
    enabled: !!video?.id,
  });

  useEffect(() => {
    if (!video) return;
    setIsLiked(Boolean(fullVideo?.isLiked ?? video.isLiked));
    setLikeCount(fullVideo?.likesCount ?? video.likesCount ?? 0);
    setCommentCount(fullVideo?.commentsCount ?? video.commentsCount ?? 0);
    setEditTitle(fullVideo?.title ?? video.title ?? '');
    setEditPrivacy((fullVideo?.privacyLevel ?? video.privacyLevel ?? 'PUBLIC') as any);
    setIsEditing(false);
    setConfirmDelete(false);
  }, [video?.id, fullVideo]);

  useEffect(() => {
    if (!video?.id) return;
    socialApi
      .getComments(video.id)
      .then((res) => {
        const raw = res.data?.data;
        setComments(raw?.comments ?? raw ?? []);
      })
      .catch(() => setComments([]));
  }, [video?.id]);

  // Keyboard navigation (Esc, Left, Right)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && index > 0) setIndex((i) => i - 1);
      if (e.key === 'ArrowRight' && index < videos.length - 1) setIndex((i) => i + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, videos.length, onClose]);

  if (!video) return null;

  const owner = fullVideo?.user || video.user || profile;
  const videoSrc = fullVideo?.videoUrl || video.videoUrl;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Log in to like videos');
      return;
    }
    const prev = isLiked;
    setIsLiked(!prev);
    setLikeCount((c) => (prev ? Math.max(0, c - 1) : c + 1));
    try {
      await (prev ? videoApi.unlikeVideo(video.id) : videoApi.likeVideo(video.id));
      queryClient.invalidateQueries({ queryKey: ['user-videos', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['user-liked-videos', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
    } catch {
      setIsLiked(prev);
      setLikeCount((c) => (prev ? c + 1 : Math.max(0, c - 1)));
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Log in to comment');
      return;
    }
    if (!commentText.trim()) return;
    try {
      const res = await socialApi.addComment(video.id, commentText.trim());
      const created = res.data?.data;
      if (created) setComments((prev) => [created, ...prev]);
      setCommentText('');
      setCommentCount((c) => c + 1);
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const handleShare = async () => {
    try {
      await socialApi.shareVideo(video.id);
    } catch {
      /* silent */
    }
    await navigator.clipboard.writeText(`${window.location.origin}/profile/${owner.username}`);
    toast.success('Link copied!');
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      toast.error('Title cannot be empty');
      return;
    }
    setBusy(true);
    try {
      await videoApi.updateVideo(video.id, {
        title: editTitle.trim(),
        privacyLevel: editPrivacy,
      });
      queryClient.invalidateQueries({ queryKey: ['user-videos', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['video-detail', video.id] });
      setIsEditing(false);
      toast.success('Video updated');
    } catch {
      toast.error('Failed to update video');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await videoApi.deleteVideo(video.id);
      queryClient.invalidateQueries({ queryKey: ['user-videos', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success('Video deleted');
      onClose();
    } catch {
      toast.error('Failed to delete video');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 md:p-6"
      onClick={onClose}
    >
      <div
        className="relative bg-vibe-card border border-vibe-border rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 left-3 z-30 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full transition-colors"
          aria-label="Close video modal"
        >
          <FaTimes />
        </button>

        {/* Left: Video stage */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[45vh] md:min-h-0">
          <video
            key={video.id}
            ref={videoRef}
            src={videoSrc}
            poster={video.thumbnailUrl || undefined}
            className="w-full h-full object-contain cursor-pointer"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            onClick={togglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {!isPlaying && (
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              aria-label="Play video"
            >
              <div className="bg-black/60 rounded-full p-5">
                <FaPlay className="text-white text-2xl ml-1" />
              </div>
            </button>
          )}

          {/* Mute toggle */}
          <button
            onClick={() => {
              if (videoRef.current) videoRef.current.muted = !isMuted;
              setIsMuted((m) => !m);
            }}
            className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full"
            aria-label="Toggle mute"
          >
            {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>

          {/* Prev / Next arrows */}
          {index > 0 && (
            <button
              onClick={() => setIndex((i) => i - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full"
              aria-label="Previous video"
            >
              <FaChevronLeft />
            </button>
          )}
          {index < videos.length - 1 && (
            <button
              onClick={() => setIndex((i) => i + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full"
              aria-label="Next video"
            >
              <FaChevronRight />
            </button>
          )}
        </div>

        {/* Right: Info, owner controls & comments */}
        <div className="w-full md:w-96 flex flex-col border-t md:border-t-0 md:border-l border-vibe-border bg-vibe-card h-[45vh] md:h-full">
          {/* Creator header */}
          <div className="p-4 border-b border-vibe-border flex items-center justify-between gap-2">
            <Link
              to={`/profile/${owner.username}`}
              onClick={onClose}
              className="flex items-center gap-3 min-w-0"
            >
              <img
                src={getAvatarUrl(owner.avatarUrl, owner.displayName, 96)}
                alt={owner.username}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getAvatarUrl(null, owner.displayName, 96);
                }}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
              <div className="min-w-0">
                <p className="text-white font-semibold text-sm truncate">{owner.displayName}</p>
                <p className="text-gray-400 text-xs truncate">@{owner.username}</p>
              </div>
            </Link>

            {isOwnProfile && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsEditing((v) => !v)}
                  className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5"
                  title="Edit video"
                >
                  <FaEdit className="text-sm" />
                </button>
                {confirmDelete ? (
                  <button
                    onClick={handleDelete}
                    disabled={busy}
                    className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-md"
                  >
                    {busy ? '...' : 'Confirm'}
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="p-2 text-gray-400 hover:text-red-400 rounded-lg hover:bg-white/5"
                    title="Delete video"
                  >
                    <FaTrash className="text-sm" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Title / description / inline edit */}
          <div className="px-4 py-3 border-b border-vibe-border space-y-2">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="input-field py-1.5 text-sm"
                  placeholder="Video title"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={editPrivacy}
                    onChange={(e) => setEditPrivacy(e.target.value as any)}
                    className="flex-1 bg-black border border-vibe-border rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="FOLLOWERS">Followers only</option>
                    <option value="PRIVATE">Private</option>
                  </select>
                  <button
                    onClick={handleSaveEdit}
                    disabled={busy}
                    className="px-3 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <FaCheck /> Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <p className="text-white text-sm font-medium">{fullVideo?.title || video.title}</p>
                  {video.privacyLevel && video.privacyLevel !== 'PUBLIC' && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
                      <FaLock className="text-[9px]" /> {video.privacyLevel}
                    </span>
                  )}
                </div>
                {(fullVideo?.description || video.description) && (
                  <p className="text-gray-400 text-xs">{fullVideo?.description || video.description}</p>
                )}
              </>
            )}

            {/* Action bar */}
            <div className="flex items-center gap-5 pt-1">
              <button
                onClick={handleLike}
                className="flex items-center gap-1.5 text-sm text-gray-200 hover:text-white"
              >
                {isLiked ? <FaHeart className="text-primary" /> : <FaRegHeart />}
                <span>{formatCount(likeCount)}</span>
              </button>
              <div className="flex items-center gap-1.5 text-sm text-gray-200">
                <FaComment />
                <span>{formatCount(commentCount)}</span>
              </div>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 text-sm text-gray-200 hover:text-white ml-auto"
              >
                <FaShare />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Comments list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {comments.length === 0 ? (
              <p className="text-gray-500 text-xs text-center mt-8">No comments yet. Be the first!</p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <img
                    src={getAvatarUrl(c.user?.avatarUrl, c.user?.displayName || 'U', 64)}
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getAvatarUrl(
                        null,
                        c.user?.displayName || 'U',
                        64
                      );
                    }}
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white">
                      <span className="font-semibold mr-1.5">@{c.user?.username}</span>
                      <span className="text-gray-200">{c.content}</span>
                    </p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Comment input */}
          <form
            onSubmit={handlePostComment}
            className="p-3 border-t border-vibe-border flex items-center gap-2.5"
          >
            <img
              src={getAvatarUrl(user?.avatarUrl, user?.displayName || 'U', 64)}
              alt=""
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = getAvatarUrl(
                  null,
                  user?.displayName || 'U',
                  64
                );
              }}
              className="w-7 h-7 rounded-full object-cover flex-shrink-0"
            />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={isAuthenticated ? 'Add a comment...' : 'Log in to comment'}
              disabled={!isAuthenticated}
              className="flex-1 bg-black/50 border border-vibe-border rounded-full px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-white/40 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || !isAuthenticated}
              className="text-primary disabled:text-gray-600 p-1"
              aria-label="Send comment"
            >
              <FaPaperPlane className="text-sm" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
