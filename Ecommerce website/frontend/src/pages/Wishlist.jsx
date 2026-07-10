import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { authAPI, productAPI } from '../services/api';
import { updateWishlistSuccess } from '../redux/slices/authSlice';
import { addToCart } from '../redux/slices/cartSlice';

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (!isAuthenticated) return;
      if (!user?.wishlist || user.wishlist.length === 0) {
        setProducts([]);
        return;
      }
      
      setLoading(true);
      try {
        const list = [];
        for (const pid of user.wishlist) {
          try {
            const res = await productAPI.getProductDetails(pid);
            if (res.data.success) {
              list.push(res.data.product);
            }
          } catch (e) {
            console.error(e);
          }
        }
        setProducts(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [isAuthenticated, user?.wishlist]);

  const handleRemove = async (pid) => {
    try {
      const res = await authAPI.toggleWishlist(pid);
      if (res.data.success) {
        dispatch(updateWishlistSuccess(res.data.wishlist));
        setProducts(prev => prev.filter(p => p.id !== pid));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (prod) => {
    dispatch(addToCart({
      productId: prod.id,
      name: prod.name,
      price: prod.salePrice || prod.price,
      image: prod.images[0],
      stock: prod.stock,
      quantity: 1
    }));
    handleRemove(prod.id);
    alert(`${prod.name} added to cart!`);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-40 pb-20 text-center flex flex-col items-center">
        <div className="p-5 bg-slate-900 border border-slate-800 text-rose-500 rounded-full mb-6">
          <FiHeart className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-extrabold text-metallic mb-3">Login Required</h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          You must be logged in to view and manage your saved umbrellas.
        </p>
        <button
          onClick={() => navigate('/login?redirect=wishlist')}
          className="bg-accent hover:bg-accent-dark text-slate-950 font-bold px-8 py-3 rounded-full text-sm transition-all"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      <h1 className="text-3xl font-extrabold text-metallic mb-8">Your Wishlist</h1>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-accent"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="glass border border-slate-900 rounded-3xl p-12 text-center max-w-xl mx-auto flex flex-col items-center">
          <p className="text-slate-500 text-sm">Your wishlist is empty.</p>
          <Link to="/shop" className="mt-6 bg-accent/10 border border-accent/20 text-accent font-bold px-6 py-2.5 rounded-full text-xs hover:bg-accent/20">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((prod) => (
            <div key={prod.id} className="glass rounded-2xl overflow-hidden border border-slate-900 flex flex-col justify-between hover:border-slate-850 transition-all duration-300">
              <Link to={`/product/${prod.id}`} className="block relative aspect-square bg-slate-900">
                <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
              </Link>

              <div className="p-4 flex flex-col flex-grow justify-between">
                <div>
                  <span className="text-[10px] text-accent uppercase font-bold tracking-wider">{prod.brand}</span>
                  <h4 className="text-sm font-bold text-slate-200 line-clamp-1 mt-0.5"><Link to={`/product/${prod.id}`}>{prod.name}</Link></h4>
                  <span className="text-sm font-bold text-slate-100 block mt-1.5">${(prod.salePrice || prod.price).toFixed(2)}</span>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-900/60">
                  <button
                    onClick={() => handleAddToCart(prod)}
                    className="w-full bg-accent hover:bg-accent-dark text-slate-950 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FiShoppingCart /> Move to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(prod.id)}
                    className="p-2 border border-slate-800 text-slate-400 hover:text-rose-400 rounded-xl transition-all"
                  >
                    <FiTrash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Wishlist;
