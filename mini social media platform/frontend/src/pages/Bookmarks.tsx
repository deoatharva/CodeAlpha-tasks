import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '../api/axios';
import { Post } from '../types';
import { Bookmark, AlertCircle } from 'lucide-react';

export default function BookmarksPage() {
  const queryClient = useQueryClient();

  // Fetch bookmarks
  const { data: bookmarkData, isLoading, isError } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: async () => {
      const { data } = await API.get('/bookmarks');
      return data.posts as Post[];
    },
  });

  // Remove bookmark mutation
  const removeBookmarkMutation = useMutation({
    mutationFn: async (postId: string) => {
      await API.delete(`/bookmarks/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      alert('Removed from bookmarks!');
    },
  });

  return (
    <div className="py-6 max-w-2xl mx-auto px-6 flex flex-col gap-6 font-sans">
      <h2 className="text-sm font-extrabold flex items-center gap-2 px-1 uppercase tracking-wider text-white">
        <Bookmark className="w-4 h-4 text-purple-400" />
        <span>Saved Creator Decks</span>
      </h2>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : isError ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-6 text-center text-red-500">
          <AlertCircle className="w-7 h-7 mx-auto mb-2" />
          <p className="font-bold text-xs uppercase tracking-wider">Connection error reading saved decks</p>
        </div>
      ) : !bookmarkData || bookmarkData.length === 0 ? (
        <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-10 text-center text-muted shadow-sm backdrop-blur-lg">
          <Bookmark className="w-8 h-8 text-white/10 mx-auto mb-3" />
          <p className="font-bold text-sm text-white/60">Bookmarks folder empty</p>
          <p className="text-xs mt-1 text-slate-500">Bookmark posts to save local logs in this panel.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {bookmarkData.map((post) => (
            <div key={post._id} className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-4 shadow-sm relative hover:border-white/10 transition-all duration-300">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center font-bold text-purple-400 text-xs uppercase">
                    {post.author?.username?.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-xs font-bold leading-none text-white block">@{post.author?.username}</span>
                    <span className="text-[8px] text-muted block mt-0.5">Saved Deck</span>
                  </div>
                </div>
                <button
                  onClick={() => removeBookmarkMutation.mutate(post._id)}
                  className="text-pink-400 hover:text-red-400 text-[10px] font-bold uppercase tracking-wider"
                >
                  Unsave
                </button>
              </div>

              <p className="text-xs text-slate-350 whitespace-pre-line leading-relaxed font-light">{post.content}</p>

              {post.images && post.images.length > 0 && (
                <img
                  src={`http://localhost:5000${post.images[0]}`}
                  alt="saved asset"
                  className="rounded-2xl max-h-64 object-cover w-full border border-white/5"
                />
              )}

              <div className="flex items-center gap-4 text-[9px] text-muted pt-2.5 border-t border-white/5 uppercase font-bold tracking-wider">
                <span>❤️ {post.likesCount} engagements</span>
                <span>💬 {post.commentsCount} logs</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
