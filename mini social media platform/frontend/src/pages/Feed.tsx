import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '../api/axios';
import { Post, Story, Comment } from '../types';
import { useAuthStore } from '../store/authStore';
import {
  Image as ImageIcon,
  Sparkles,
  Heart,
  MessageCircle,
  Bookmark,
  Send,
  Plus,
  Trash2,
  AlertCircle,
  X,
  Compass,
} from 'lucide-react';

export default function Feed() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [stories, setStories] = useState<Story[]>([]);
  
  // Selected post for comments slide-out
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const storyInputRef = useRef<HTMLInputElement>(null);

  // Story Lightbox State
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  // Fetch Stories
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const { data } = await API.get('/stories/feed');
        setStories(data.stories);
      } catch (err) {
        console.error('Error fetching stories:', err);
      }
    };
    fetchStories();
  }, []);

  // Fetch Posts Feed
  const { data: feedData, isLoading, isError } = useQuery({
    queryKey: ['feed'],
    queryFn: async () => {
      const { data } = await API.get('/posts/feed');
      return data;
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImages((prev) => [...prev, ...filesArray]);

      const previews = filesArray.map((file) => URL.createObjectURL(file));
      setImagePreviews((prev) => [...prev, ...previews]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Create Post
  const createPostMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await API.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      setContent('');
      setImages([]);
      setImagePreviews([]);
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && images.length === 0) return;

    const formData = new FormData();
    formData.append('content', content);
    images.forEach((img) => {
      formData.append('images', img);
    });

    createPostMutation.mutate(formData);
  };

  // Create Story
  const createStoryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await API.post('/stories', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: (data) => {
      setStories((prev) => [data.story, ...prev]);
      alert('Vibe story posted successfully!');
    },
  });

  const handleStoryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const formData = new FormData();
      formData.append('media', e.target.files[0]);
      createStoryMutation.mutate(formData);
    }
  };

  // Generate AI Caption
  const generateAiCaption = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const { data } = await API.post('/posts/ai-caption', { description: aiPrompt });
      setContent(data.caption);
      setShowAiModal(false);
      setAiPrompt('');
    } catch (err) {
      console.error(err);
      alert('Failed to generate caption.');
    } finally {
      setAiLoading(false);
    }
  };

  // Likes Mutation
  const toggleLikeMutation = useMutation({
    mutationFn: async ({ postId, liked }: { postId: string; liked: boolean }) => {
      if (liked) {
        await API.delete(`/likes/${postId}`);
      } else {
        await API.post(`/likes/${postId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      if (selectedPost) {
        refetchSelectedPost();
      }
    },
  });

  // Bookmark Mutation
  const toggleBookmarkMutation = useMutation({
    mutationFn: async ({ postId, bookmarked }: { postId: string; bookmarked: boolean }) => {
      if (bookmarked) {
        await API.delete(`/bookmarks/${postId}`);
      } else {
        await API.post(`/bookmarks/${postId}`);
      }
    },
    onSuccess: () => {
      alert('Bookmarks updated.');
    },
  });

  // Comments for Selected Post
  const { data: activeComments, refetch: refetchComments } = useQuery({
    queryKey: ['comments', selectedPost?._id],
    queryFn: async () => {
      if (!selectedPost?._id) return [];
      const { data } = await API.get(`/comments/post/${selectedPost._id}`);
      return data.comments as Comment[];
    },
    enabled: !!selectedPost?._id,
  });

  const commentMutation = useMutation({
    mutationFn: async (text: string) => {
      const { data } = await API.post('/comments', {
        postId: selectedPost?._id,
        content: text,
      });
      return data;
    },
    onSuccess: () => {
      setNewCommentText('');
      refetchComments();
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      if (selectedPost) {
        refetchSelectedPost();
      }
    },
  });

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    commentMutation.mutate(newCommentText);
  };

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await API.delete(`/posts/${postId}`);
    },
    onSuccess: () => {
      setSelectedPost(null);
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  const refetchSelectedPost = async () => {
    if (!selectedPost) return;
    try {
      const { data } = await API.get(`/posts/${selectedPost._id}`);
      setSelectedPost(data.post);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="py-6 max-w-2xl mx-auto px-4 flex flex-col gap-6 relative min-h-screen">
      
      {/* ==================== STORIES CAPUSLES ==================== */}
      <div className="flex gap-4 overflow-x-auto py-2 no-scrollbar border-b border-white/5 pb-4">
        {/* Add Story */}
        <div className="flex flex-col items-center flex-shrink-0 cursor-pointer">
          <input type="file" ref={storyInputRef} onChange={handleStoryUpload} className="hidden" accept="image/*" />
          <div
            onClick={() => storyInputRef.current?.click()}
            className="w-14 h-14 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center hover:border-purple-400 hover:bg-white/5 transition-all group"
          >
            <Plus className="w-5 h-5 text-slate-500 group-hover:text-purple-400 transition-colors" />
          </div>
          <span className="text-[10px] text-muted font-semibold mt-1.5 uppercase tracking-wider">Add Story</span>
        </div>

        {/* Stories list */}
        {stories.map((story) => (
          <div key={story._id} className="flex flex-col items-center flex-shrink-0 select-none">
            <div className="w-14 h-14 rounded-2xl p-[1.5px] bg-gradient-to-tr from-indigo-500 to-pink-500 shadow-[0_0_10px_rgba(168,85,247,0.15)]">
              <img
                onClick={() => setActiveStory(story)}
                src={`http://localhost:5000${story.mediaUrl}`}
                alt="story"
                className="w-full h-full object-cover rounded-2xl border-2 border-background cursor-pointer"
              />
            </div>
            <span className="text-[10px] text-muted mt-1.5 font-bold truncate max-w-[65px]">
              @{story.userId.username}
            </span>
          </div>
        ))}
      </div>

      {/* ==================== VIBE COMPOSER ==================== */}
      <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-3 relative shadow-xl backdrop-blur-lg overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <span className="text-[10px] font-bold text-purple-400 tracking-wider uppercase flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>Composer Deck</span>
          </span>
          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-tr from-indigo-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl text-[9px] uppercase tracking-wider font-bold text-purple-400 hover:opacity-90 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Draft AI Caption</span>
          </button>
        </div>

        <form onSubmit={handlePostSubmit} className="flex flex-col gap-3">
          <div className="flex gap-3">
            <img
              src={useAuthStore.getState().profile?.avatar ? `http://localhost:5000${useAuthStore.getState().profile?.avatar}` : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
              alt="avatar"
              className="w-9 h-9 rounded-xl object-cover border border-white/10"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's your vibe today? Compile a new deck..."
              className="flex-1 bg-transparent text-xs placeholder-muted resize-none border-none outline-none focus:ring-0 min-h-[55px] py-1 text-foreground"
            />
          </div>

          {/* Previews */}
          {imagePreviews.length > 0 && (
            <div className="flex gap-2 overflow-x-auto py-2">
              {imagePreviews.map((prev, index) => (
                <div key={index} className="relative w-16 h-16 flex-shrink-0">
                  <img src={prev} alt="preview" className="w-full h-full object-cover rounded-xl border border-white/10" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-black/80 rounded-full flex items-center justify-center text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Composer Actions */}
          <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
            <div className="flex items-center gap-3">
              <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" multiple accept="image/*" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 text-[10px] text-muted hover:text-white transition-colors font-bold uppercase tracking-wider"
              >
                <ImageIcon className="w-4 h-4 text-purple-400" />
                <span>Add Image</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={createPostMutation.isPending || (!content.trim() && images.length === 0)}
              className="px-4 py-1.5 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-md shadow-purple-500/20"
            >
              Post Deck
            </button>
          </div>
        </form>
      </div>

      {/* ==================== EDITORIAL FEED DECKS ==================== */}
      {isLoading ? (
        <div className="flex flex-col gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-5 flex flex-col gap-4 animate-pulse h-64" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-6 text-center text-red-500 font-mono">
          <AlertCircle className="w-7 h-7 mx-auto mb-2" />
          <p className="font-bold text-xs uppercase tracking-wider">Feed Stream Connection Lost</p>
        </div>
      ) : feedData?.posts?.length === 0 ? (
        <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-10 text-center text-muted">
          <p className="font-bold text-sm">No decks published yet</p>
          <p className="text-xs mt-1">Start connecting with suggested creators on the right column.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {feedData?.posts?.map((post: Post) => {
            const isAuthor = post.author?._id === user?.id;
            const hasMedia = post.images && post.images.length > 0;

            return (
              <div
                key={post._id}
                className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-4 shadow-sm hover:border-white/10 transition-all duration-300 relative group overflow-hidden"
              >
                
                {/* Text Layout (Non-media posts) */}
                {!hasMedia ? (
                  <div className="flex flex-col gap-3.5">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8.5 h-8.5 rounded-xl bg-purple-500/10 flex items-center justify-center font-bold text-purple-400 text-xs">
                          {post.author?.username?.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="text-xs font-bold block text-white">@{post.author?.username}</span>
                          <span className="text-[9px] text-slate-500 block mt-0.5">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      {isAuthor && (
                        <button onClick={() => deletePostMutation.mutate(post._id)} className="text-slate-500 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-light">{post.content}</p>
                  </div>
                ) : (
                  /* Visual Editorial Layout (For posts with media) */
                  <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-slate-950/20 aspect-[4/3] md:aspect-[16/10]">
                    <img
                      src={`http://localhost:5000${post.images[0]}`}
                      alt="vibe visual"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                    />
                    
                    {/* Header Overlay */}
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-20">
                      <div className="bg-black/45 backdrop-blur-md border border-white/10 rounded-xl px-3 py-1.5 flex items-center gap-2">
                        <div className="w-5 h-5 rounded-lg bg-purple-400/20 flex items-center justify-center font-bold text-purple-400 text-[10px]">
                          {post.author?.username?.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="text-[10px] font-bold text-white">@{post.author?.username}</span>
                      </div>
                      {isAuthor && (
                        <button
                          onClick={() => deletePostMutation.mutate(post._id)}
                          className="w-7 h-7 bg-black/45 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Bottom Editorial Badge Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 bg-black/45 backdrop-blur-md border border-white/10 rounded-xl p-3 flex justify-between items-center z-20">
                      <div className="flex flex-col min-w-0 pr-4">
                        <span className="text-[11px] font-light text-white truncate max-w-[280px]">
                          {post.content}
                        </span>
                        <span className="text-[8px] text-slate-500 mt-0.5">{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                      <span className="text-[9px] text-purple-400 font-bold uppercase tracking-wider flex-shrink-0">VISUAL_DECK</span>
                    </div>
                  </div>
                )}

                {/* Shared Action Panel */}
                <div className="flex items-center justify-between text-muted border-t border-white/5 pt-3">
                  <button
                    onClick={() => toggleLikeMutation.mutate({ postId: post._id, liked: false })}
                    className="flex items-center gap-1.5 hover:text-red-500 transition-colors text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Heart className="w-4 h-4 text-muted hover:fill-red-500 hover:text-red-500" />
                    <span>({post.likesCount})</span>
                  </button>

                  <button
                    onClick={() => setSelectedPost(post)}
                    className="flex items-center gap-1.5 hover:text-purple-400 transition-colors text-[10px] font-bold uppercase tracking-wider"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Logs ({post.commentsCount})</span>
                  </button>

                  <button
                    onClick={() => toggleBookmarkMutation.mutate({ postId: post._id, bookmarked: false })}
                    className="flex items-center gap-1.5 hover:text-pink-400 transition-colors text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>Index</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ==================== STORY LIGHTBOX ==================== */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#13111A] border border-white/5 rounded-3xl p-5 flex flex-col gap-4 relative">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-bold text-white tracking-widest uppercase">
                Story by @{activeStory.userId.username}
              </span>
              <button onClick={() => setActiveStory(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <img
              src={`http://localhost:5000${activeStory.mediaUrl}`}
              alt="story media"
              className="w-full h-80 object-cover rounded-2xl border border-white/10"
            />
            
            <span className="text-[9px] text-slate-500 font-bold text-center uppercase tracking-widest">
              Capsule automatically disappears in 24 hours
            </span>
          </div>
        </div>
      )}

      {/* ==================== FROSTED COMMENT INSPECTOR SLIDE-OVER ==================== */}
      {selectedPost && (
        <div className="fixed inset-y-0 right-0 w-full md:w-[420px] z-40 bg-[#13111A]/90 border-l border-white/10 shadow-2xl flex flex-col backdrop-blur-xl animate-slide-in">
          {/* Header */}
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Deck comments
              </span>
              <span className="text-[9px] text-slate-500 uppercase mt-0.5">
                Deck by @{selectedPost.author?.username}
              </span>
            </div>
            <button
              onClick={() => setSelectedPost(null)}
              className="text-slate-400 hover:text-white p-1 border border-white/10 rounded-xl"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Inspector Body */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 font-sans text-xs">
            {/* Logs print */}
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col gap-2 relative">
              <p className="leading-relaxed text-slate-300 text-xs font-light">
                {selectedPost.content}
              </p>
            </div>

            {/* Media */}
            {selectedPost.images && selectedPost.images.length > 0 && (
              <div className="border border-white/5 rounded-2xl overflow-hidden bg-slate-950/20">
                <img
                  src={`http://localhost:5000${selectedPost.images[0]}`}
                  alt="packet media asset"
                  className="w-full object-cover max-h-60"
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between border-y border-white/5 py-3 my-1">
              <button
                onClick={() => toggleLikeMutation.mutate({ postId: selectedPost._id, liked: false })}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 rounded-xl text-[10px] font-bold uppercase tracking-wider text-purple-400"
              >
                <Heart className="w-4 h-4" />
                <span>Like ({selectedPost.likesCount})</span>
              </button>

              <button
                onClick={() => toggleBookmarkMutation.mutate({ postId: selectedPost._id, bookmarked: false })}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-wider text-white"
              >
                <Bookmark className="w-4 h-4" />
                <span>Index</span>
              </button>
            </div>

            {/* Comment Threads */}
            <div className="flex flex-col gap-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">// Logs:</span>
              
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {activeComments?.length === 0 ? (
                  <p className="text-[9px] text-muted italic">// No logs posted.</p>
                ) : (
                  activeComments?.map((c) => (
                    <div key={c._id} className="text-[10px] bg-white/5 border border-white/5 rounded-xl p-2.5">
                      <div className="flex justify-between items-center mb-1 text-[8px] text-slate-500">
                        <span className="font-bold text-slate-350">@{c.userId?.username}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="leading-relaxed text-slate-200">{c.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Type a comment log..."
                  className="flex-1 bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none focus:border-purple-500/50"
                />
                <button
                  type="submit"
                  disabled={commentMutation.isPending || !newCommentText.trim()}
                  className="bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/25 text-purple-400 p-2 rounded-xl transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* ==================== AI CAPTION MODAL ==================== */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#13111A] border border-white/5 rounded-3xl p-6 flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="font-bold text-white text-xs uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>AI Caption Draft</span>
              </h3>
              <button onClick={() => setShowAiModal(false)} className="text-muted hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe your visual (e.g. 'workstation late at night with fuchsia neon glows')..."
              className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-white placeholder-slate-700 resize-none outline-none focus:border-purple-500/50 h-24"
            />
            <button
              onClick={generateAiCaption}
              disabled={aiLoading || !aiPrompt.trim()}
              className="w-full bg-purple-500/10 border border-purple-500/35 hover:bg-purple-500/20 text-purple-400 font-bold rounded-xl py-2.5 text-xs uppercase tracking-wider transition-colors flex items-center justify-center"
            >
              {aiLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Generate Caption'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
