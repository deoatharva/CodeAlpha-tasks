import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiCalendar, FiUser } from 'react-icons/fi';
import { blogAPI } from '../services/api';

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  const blogCategories = [
    { id: '', name: 'All Topics' },
    { id: 'Umbrella Buying Guides', name: 'Buying Guides' },
    { id: 'Travel Essentials', name: 'Travel Guides' },
    { id: 'Outdoor Lifestyle', name: 'Outdoor Lifestyle' }
  ];

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const res = await blogAPI.getBlogs({
          category: activeCategory,
          search
        });
        if (res.data.success) {
          setBlogs(res.data.blogs);
        }
      } catch (err) {
        console.error('Failed to load blog posts', err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(fetchBlogs, search ? 300 : 0);
    return () => clearTimeout(delayDebounce);
  }, [activeCategory, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* Blog header */}
      <div className="text-center mb-16 max-w-2xl mx-auto">
        <span className="text-accent text-xs font-bold uppercase tracking-[0.2em]">The UmbrellaHub Journal</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-metallic tracking-tight mt-2.5 mb-4">Rain & Lifestyle</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Expert guides on wind resistance, seasonal outdoor gear packing tips, and advice on choosing durable materials.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 border-b border-slate-900 pb-5">
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {blogCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 border rounded-full text-xs font-bold flex-shrink-0 transition-all ${activeCategory === cat.id ? 'border-accent text-accent bg-accent/5' : 'border-slate-800 text-slate-400 hover:border-slate-700'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full bg-slate-900 border border-slate-800 rounded-full py-2 pl-4 pr-10 text-xs text-slate-200 focus:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FiSearch className="absolute right-3.5 top-3 text-slate-500 w-4 h-4" />
        </div>
      </div>

      {/* Articles list grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-accent"></div>
        </div>
      ) : blogs.length === 0 ? (
        <div className="glass border border-slate-900 rounded-3xl p-12 text-center">
          <p className="text-slate-500 text-sm">No journal articles match your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogs.map((blog) => (
            <article
              key={blog.blogId}
              className="glass rounded-3xl overflow-hidden border border-slate-900 hover:border-slate-850 hover:shadow-premium-hover transition-all duration-300 flex flex-col group"
            >
              <Link to={`/blog/${blog.slug}`} className="block aspect-[16/9] overflow-hidden bg-slate-900 relative">
                <img
                  src={blog.featuredImage}
                  alt={blog.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute bottom-4 left-4 bg-slate-950/80 border border-slate-800 text-[10px] text-accent font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {blog.category}
                </span>
              </Link>

              <div className="p-6 flex flex-col flex-grow">
                {/* Meta details */}
                <div className="flex items-center gap-4 text-[10px] text-slate-500 font-semibold mb-3">
                  <span className="flex items-center gap-1"><FiCalendar /> {new Date(blog.publishedAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><FiUser /> {blog.author}</span>
                </div>

                <h3 className="text-xl font-bold text-slate-200 group-hover:text-accent transition-colors duration-200 line-clamp-2 leading-snug">
                  <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                </h3>
                
                <p className="text-slate-400 text-xs mt-3 leading-relaxed line-clamp-3">
                  {blog.content.replace(/[#*`_]/g, '').slice(0, 150)}...
                </p>

                <div className="mt-6 pt-4 border-t border-slate-900/60 mt-auto">
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="text-xs font-bold text-accent hover:text-accent-dark transition-colors inline-block"
                  >
                    Read Full Article →
                  </Link>
                </div>
              </div>

            </article>
          ))}
        </div>
      )}

    </div>
  );
};

export default BlogList;
