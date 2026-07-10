import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '../api/axios';
import { Profile as ProfileType } from '../types';
import { useAuthStore } from '../store/authStore';
import { useState, useRef } from 'react';
import { ArrowLeft, UserPlus, UserMinus, MessageSquare, Camera, Sparkles } from 'lucide-react';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, updateProfile } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editMode, setEditMode] = useState(false);
  const [bio, setBio] = useState('');
  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);

  // Fetch target profile
  const { data: profileData, isLoading, isError } = useQuery({
    queryKey: ['profile', username],
    queryFn: async () => {
      const { data } = await API.get(`/profile/${username}`);
      return data as { profile: ProfileType; isFollowing: boolean };
    },
  });

  // Fetch posts from this target user
  const { data: postsRes } = useQuery({
    queryKey: ['user-posts', username],
    queryFn: async () => {
      const { data } = await API.get(`/posts/user/${username}`);
      return data.posts;
    },
    enabled: !!profileData?.profile,
  });

  const isMe = user?.id === profileData?.profile?.userId;

  // Follow/Unfollow Mutation
  const followMutation = useMutation({
    mutationFn: async () => {
      if (!profileData?.profile) return;
      await API.post(`/follow/${profileData.profile.userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
    },
  });

  // Message Creator
  const messageMutation = useMutation({
    mutationFn: async () => {
      if (!profileData?.profile) return;
      const { data } = await API.post('/chat/conversation', { recipientId: profileData.profile.userId });
      return data.conversation;
    },
    onSuccess: (conversation) => {
      if (conversation) {
        navigate('/messages');
      }
    },
  });

  // Avatar Upload
  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await API.post('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.profile;
    },
    onSuccess: (updatedProf) => {
      updateProfile(updatedProf);
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      alert('Avatar uploaded successfully!');
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      avatarMutation.mutate(e.target.files[0]);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put('/profile', { fullName, bio });
      updateProfile(data.profile);
      setEditMode(false);
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = () => {
    if (profileData?.profile) {
      setFullName(profileData.profile.fullName);
      setBio(profileData.profile.bio || '');
      setEditMode(true);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center animate-pulse flex flex-col gap-4 max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-full bg-white/5 mx-auto" />
        <div className="h-4 bg-white/5 w-1/2 mx-auto rounded" />
      </div>
    );
  }

  if (isError || !profileData?.profile) {
    return (
      <div className="p-8 text-center text-red-500 font-mono">
        <p className="font-bold">CREATOR IDENTITY OFFLINE</p>
        <button onClick={() => navigate('/feed')} className="mt-4 text-xs text-purple-400 underline">
          Return to Feed
        </button>
      </div>
    );
  }

  const profile = profileData.profile;
  const isFollowing = profileData.isFollowing;

  return (
    <div className="py-6 max-w-2xl mx-auto px-4 flex flex-col gap-6 relative min-h-screen">
      
      {/* Header back link */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-4">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-white uppercase tracking-wider">{profile.fullName}</span>
          <span className="text-[9px] text-muted uppercase mt-0.5">Creator ID: @{profile.username}</span>
        </div>
      </div>

      {/* ==================== CREATOR IDENTITY DECK ==================== */}
      <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-5 relative shadow-xl backdrop-blur-lg overflow-hidden flex flex-col md:flex-row gap-6 items-center">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Avatar Area */}
        <div className="relative group flex-shrink-0">
          <img
            src={profile.avatar ? `http://localhost:5000${profile.avatar}` : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
            alt={profile.username}
            className="w-24 h-24 rounded-3xl object-cover border border-white/10 shadow-lg shadow-purple-500/5"
          />
          {isMe && (
            <>
              <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
              >
                <Camera className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Info Column */}
        <div className="flex-1 flex flex-col gap-3 text-center md:text-left min-w-0">
          <div>
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <h2 className="text-base font-extrabold text-white">{profile.fullName}</h2>
              <span className="text-[10px] text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full self-center md:self-auto tracking-wider uppercase">
                Creator
              </span>
            </div>
            <span className="text-[10px] text-muted block mt-0.5 font-medium">@{profile.username}</span>
          </div>

          <p className="text-xs text-slate-300 font-light leading-relaxed">
            {profile.bio || 'This creator hasn\'t compiled a bio block yet.'}
          </p>

          {/* Follow metrics */}
          <div className="flex justify-center md:justify-start gap-5 text-xs text-slate-400 border-t border-white/5 pt-3 mt-1.5 uppercase font-bold tracking-wider text-[9px]">
            <div>
              <span className="text-white font-extrabold">{profile.followingCount || 0}</span> Following
            </div>
            <div>
              <span className="text-white font-extrabold">{profile.followersCount || 0}</span> Followers
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col gap-2 w-full md:w-auto flex-shrink-0">
          {isMe ? (
            <button
              onClick={startEdit}
              className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all"
            >
              Configure Deck
            </button>
          ) : (
            <>
              <button
                onClick={() => followMutation.mutate()}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all border ${
                  isFollowing
                    ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                    : 'bg-gradient-to-tr from-indigo-500 to-pink-500 text-white shadow-md shadow-purple-500/20 hover:opacity-95'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserMinus className="w-3.5 h-3.5" />
                    <span>Unfollow</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Follow</span>
                  </>
                )}
              </button>

              <button
                onClick={() => messageMutation.mutate()}
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </button>
            </>
          )}
        </div>

      </div>

      {/* ==================== EDIT FORM (MODAL IN-PLACE) ==================== */}
      {editMode && (
        <form onSubmit={handleEditSubmit} className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-5 flex flex-col gap-4 relative shadow-xl backdrop-blur-lg">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Configure Creator Profile</span>
          </h3>

          <div className="flex flex-col gap-3 text-xs">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-muted uppercase tracking-wider font-bold">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-white outline-none focus:border-purple-500/50"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-muted uppercase tracking-wider font-bold">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-white outline-none focus:border-purple-500/50 h-20 resize-none"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end border-t border-white/5 pt-3">
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="px-4 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 bg-gradient-to-tr from-indigo-500 to-pink-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
            >
              Save Deck
            </button>
          </div>
        </form>
      )}

      {/* ==================== CREATOR DECKS (POSTS GALLERY) ==================== */}
      <div className="flex flex-col gap-4">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">// Published Decks</span>

        {postsRes?.length === 0 ? (
          <div className="bg-[#13111A]/20 border border-white/5 rounded-3xl p-8 text-center text-muted">
            <p className="text-xs">No active decks compiled by this creator.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {postsRes?.map((post: any) => {
              const hasMedia = post.images && post.images.length > 0;
              return (
                <div
                  key={post._id}
                  onClick={() => navigate('/feed')}
                  className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col justify-between shadow-sm cursor-pointer hover:border-purple-500/40 transition-all duration-300 relative group overflow-hidden aspect-[4/3]"
                >
                  {hasMedia ? (
                    <>
                      <img
                        src={`http://localhost:5000${post.images[0]}`}
                        alt="vibe visual"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all" />
                      
                      {/* Floating bottom badge */}
                      <div className="absolute bottom-3 left-3 right-3 bg-black/45 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex justify-between items-center z-10">
                        <span className="text-[10px] font-light text-white truncate max-w-[140px]">{post.content}</span>
                        <span className="text-[9px] text-pink-400 font-bold">❤️ {post.likesCount}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col justify-between h-full relative z-10">
                      <p className="text-xs text-slate-300 font-light leading-relaxed truncate-2-lines">{post.content}</p>
                      <div className="flex justify-between items-center text-[9px] text-slate-500 mt-2">
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        <span className="text-pink-400 font-bold">❤️ {post.likesCount}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
