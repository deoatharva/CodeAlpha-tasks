import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiCalendar, FiUser, FiArrowLeft, FiTag, FiShoppingCart } from 'react-icons/fi';
import { blogAPI, productAPI } from '../services/api';

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const fetchBlogData = async () => {
      setLoading(true);
      try {
        const res = await blogAPI.getBlogBySlug(slug);
        if (res.data.success) {
          setBlog(res.data.blog);
        }

        // Fetch 2 products for the sidebar checkout conversion widget
        const prodRes = await productAPI.getProducts({ limit: 2 });
        if (prodRes.data.success) {
          setFeaturedProducts(prodRes.data.products);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogData();
  }, [slug]);

  // Clean Markdown Parser Simulator
  const renderParsedContent = (rawText) => {
    if (!rawText) return null;
    const lines = rawText.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-4" />;
      
      // H1 Header (# )
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx} className="text-3xl font-black text-slate-100 mt-8 mb-4 tracking-tight">{trimmed.replace('# ', '')}</h1>;
      }
      // H2 Header (## )
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx} className="text-2xl font-bold text-slate-200 mt-6 mb-3 border-b border-slate-900 pb-2">{trimmed.replace('## ', '')}</h2>;
      }
      // Bullet list (- )
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const text = trimmed.substring(2);
        // Bold split check
        if (text.includes('**')) {
          const parts = text.split('**');
          return (
            <ul key={idx} className="list-disc list-inside text-slate-400 pl-4 my-2 text-sm leading-relaxed">
              <li>
                <strong>{parts[1]}</strong>{parts[2]}
              </li>
            </ul>
          );
        }
        return (
          <ul key={idx} className="list-disc list-inside text-slate-400 pl-4 my-2 text-sm leading-relaxed">
            <li>{text}</li>
          </ul>
        );
      }
      
      return <p key={idx} className="text-slate-400 text-sm leading-relaxed mb-4">{trimmed}</p>;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-accent"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-7xl mx-auto px-4 pt-32 pb-16 text-center">
        <h2 className="text-2xl font-bold">Article not found</h2>
        <button onClick={() => navigate('/blog')} className="mt-4 bg-accent text-slate-950 font-bold px-6 py-2 rounded-full">
          Back to Journal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* Back button */}
      <Link to="/blog" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-accent font-semibold mb-8">
        <FiArrowLeft /> Back to Journal
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        
        {/* Left 2 Columns: Article Content */}
        <div className="lg:col-span-2">
          
          {/* Header Image */}
          <div className="aspect-[21/9] w-full rounded-3xl overflow-hidden bg-slate-900 border border-slate-900 mb-8">
            <img src={blog.featuredImage} alt={blog.title} className="w-full h-full object-cover" />
          </div>

          {/* Meta Details */}
          <div className="flex items-center gap-5 text-xs text-slate-400 font-semibold mb-4 border-b border-slate-900 pb-4">
            <span className="flex items-center gap-1.5"><FiCalendar /> {new Date(blog.publishedAt).toLocaleDateString()}</span>
            <span className="flex items-center gap-1.5"><FiUser /> By {blog.author}</span>
            <span className="flex items-center gap-1.5 text-accent"><FiTag /> {blog.category}</span>
          </div>

          {/* Article Title */}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight leading-tight mb-8">
            {blog.title}
          </h1>

          {/* Rendered Text Content */}
          <div className="article-body prose prose-invert max-w-none">
            {renderParsedContent(blog.content)}
          </div>

        </div>

        {/* Right Column: Conversion Sidebar */}
        <div className="flex flex-col gap-8 lg:sticky lg:top-28">
          
          {/* Quick Shop Widget */}
          {featuredProducts.length > 0 && (
            <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-6 glass">
              <h3 className="font-bold text-slate-200 text-sm border-b border-slate-900 pb-3 uppercase tracking-wider mb-5">
                Gear Up for the Storm
              </h3>
              
              <div className="flex flex-col gap-4">
                {featuredProducts.map((p) => (
                  <div key={p.id} className="flex gap-4 items-center bg-slate-900/20 border border-slate-900 rounded-2xl p-3 hover:border-slate-850 transition-all">
                    <img src={p.images[0]} alt={p.name} className="w-14 h-14 object-cover rounded-xl bg-slate-900 flex-shrink-0" />
                    <div className="flex-grow">
                      <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{p.name}</h4>
                      <span className="text-xs text-accent font-semibold block mt-0.5">${(p.salePrice || p.price).toFixed(2)}</span>
                      <Link
                        to={`/product/${p.id}`}
                        className="text-[10px] text-slate-400 hover:text-accent font-bold mt-1.5 flex items-center gap-1"
                      >
                        <FiShoppingCart /> Shop Now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Article Newsletter widget */}
          <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-6 glass text-center">
            <h3 className="font-bold text-slate-200 text-sm mb-2">Love what you read?</h3>
            <p className="text-xs text-slate-500 mb-4 leading-normal">Get email notifications when we post new travel recommendations or umbrella Buying Guides.</p>
            <input
              type="email"
              placeholder="name@email.com"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none mb-3"
            />
            <button
              onClick={() => alert('Successfully joined the article mailing list!')}
              className="w-full bg-accent text-slate-950 font-bold py-2.5 rounded-full text-xs uppercase tracking-wider"
            >
              Subscribe
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default BlogDetail;
