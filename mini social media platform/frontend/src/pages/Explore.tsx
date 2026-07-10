import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { API } from '../api/axios';
import { Profile, Post } from '../types';
import { Link } from 'react-router-dom';
import { Search, Hash, Flame } from 'lucide-react';

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  // Search profiles query
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return [];
      const { data } = await API.get(`/users/search?q=${debouncedQuery}`);
      return data.profiles as Profile[];
    },
    enabled: !!debouncedQuery,
  });

  // Fetch trending posts
  const { data: trendingPosts, isLoading: trendingLoading } = useQuery({
    queryKey: ['trending'],
    queryFn: async () => {
      const { data } = await API.get('/posts/explore');
      return data.posts as Post[];
    },
  });

  const popularHashtags = ['design', 'uidesign', 'javascript', 'creators', 'webdev', 'ai'];

  return (
    <div className="py-6 max-w-2xl mx-auto px-6 flex flex-col gap-6 font-sans">
      
      {/* Search Input Box */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search creators, tags, or names..."
          className="w-full bg-[#13111A]/40 border border-white/5 focus:border-purple-500/50 rounded-2xl pl-12 pr-4 py-3.5 text-xs outline-none transition-all placeholder-slate-650 shadow-sm"
        />
      </div>

      {/* Search Results */}
      {debouncedQuery && (
        <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-3 shadow-md backdrop-blur-lg">
          <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">Query Matches</h3>
          {searchLoading ? (
            <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto my-2"></div>
          ) : !searchResults || searchResults.length === 0 ? (
            <p className="text-xs text-muted font-light">No creators discovered matching "{debouncedQuery}"</p>
          ) : (
            <div className="flex flex-col gap-2">
              {searchResults.map((p) => (
                <Link
                  key={p._id}
                  to={`/profile/${p.username}`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5"
                >
                  <img
                    src={p.avatar ? `http://localhost:5000${p.avatar}` : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
                    alt={p.username}
                    className="w-8.5 h-8.5 rounded-xl object-cover"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-white leading-tight">{p.fullName}</span>
                    <span className="text-[9px] text-muted truncate">@{p.username}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Popular Hashtags */}
      <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-3 shadow-md backdrop-blur-lg">
        <h3 className="text-[10px] font-bold text-pink-400 uppercase tracking-widest flex items-center gap-2">
          <Flame className="w-4 h-4 text-pink-400" />
          <span>Trending channels</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {popularHashtags.map((tag) => (
            <Link
              key={tag}
              to={`/feed`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-purple-500/10 border border-white/5 hover:border-purple-500/20 rounded-xl text-xs font-semibold transition-all text-white"
            >
              <Hash className="w-3.5 h-3.5 text-muted" />
              <span>{tag}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Trending vibes list */}
      <div className="flex flex-col gap-4">
        <h3 className="text-[10px] font-bold tracking-widest text-purple-400 uppercase px-1">Network Activity Feed</h3>
        {trendingLoading ? (
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mt-4"></div>
        ) : !trendingPosts || trendingPosts.length === 0 ? (
          <p className="text-xs text-muted text-center py-6">No activity discovered.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {trendingPosts.map((post) => (
              <div key={post._id} className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-4 flex flex-col gap-3 shadow-sm hover:border-white/10 transition-all duration-300">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8.5 h-8.5 rounded-xl bg-purple-500/10 flex items-center justify-center font-bold text-purple-400 text-xs">
                      {post.author?.username?.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <Link to={`/profile/${post.author?.username}`} className="text-xs font-bold hover:underline text-white block">
                        @{post.author?.username}
                      </Link>
                      <span className="text-[8px] text-muted">Trending node</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-line font-light">{post.content}</p>
                {post.images && post.images.length > 0 && (
                  <img src={`http://localhost:5000${post.images[0]}`} alt="trending asset" className="rounded-2xl max-h-60 object-cover w-full border border-white/5" />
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
    </div>
  );
}
