import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import { productAPI } from '../services/api';
import {
  productsStart,
  productsSuccess,
  productsFailure,
  categoriesSuccess,
  setFilters,
  resetFilters
} from '../redux/slices/productSlice';
import { FiGrid, FiList, FiSliders, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Shop = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { products, categories, filters, loading, totalPages, currentPage } = useSelector(state => state.products);
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await productAPI.getCategories();
        if (res.data.success) {
          dispatch(categoriesSuccess(res.data.categories));
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCats();
  }, [dispatch]);

  // Sync URL search params with Redux filters
  useEffect(() => {
    const queryCategory = searchParams.get('category') || '';
    const querySearch = searchParams.get('search') || '';
    const querySort = searchParams.get('sort') || 'best-selling';

    dispatch(setFilters({
      category: queryCategory,
      search: querySearch,
      sort: querySort
    }));
  }, [searchParams, dispatch]);

  // Fetch products when filters or currentPage change
  useEffect(() => {
    const fetchFilteredProducts = async () => {
      dispatch(productsStart());
      try {
        const queryParams = {
          page: currentPage,
          limit: 9,
          ...filters
        };
        const res = await productAPI.getProducts(queryParams);
        if (res.data.success) {
          dispatch(productsSuccess(res.data));
        }
      } catch (err) {
        dispatch(productsFailure(err.message));
      }
    };

    fetchFilteredProducts();
  }, [filters, currentPage, dispatch]);

  const handleFilterChange = (key, value) => {
    dispatch(setFilters({ [key]: value }));
    // Update URL if category, search or sort changes
    if (key === 'category' || key === 'sort') {
      const newParams = new URLSearchParams(searchParams);
      if (value) newParams.set(key, value);
      else newParams.delete(key);
      setSearchParams(newParams);
    }
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
    setSearchParams({});
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      // In productSlice we store current page, let's write a small trigger or just call API directly
      dispatch(setFilters({})); // Triggers useEffect since we update reference
      // Actually, since currentPage is in state, let's add page to our dispatch filters:
      // But page is not inside filters, so we can just update filters or dispatch page.
      // To keep it simple, we can pass currentPage directly to the API in our products fetch.
      // Let's pass page back through setFilters or store it inside filters state.
      // Let's look at productSlice.js: currentPage is modified by productsSuccess.
      // Let's dispatch setFilters with an empty object to trigger product fetch, and we can pass page inside setFilters!
      // In productSlice, filters is just an object. Let's write setFilters to handle changing pages.
      // Wait, let's look at productSlice.js: it does not have a setPage reducer.
      // But we can store a key `page` inside filters! Let's do that:
      dispatch(setFilters({ page }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* Page Title */}
      <div className="border-b border-slate-900 pb-5 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-metallic">Shop Rain Shields</h1>
          <p className="text-xs text-slate-400 mt-1">Explore our range of premium, wind-engineered umbrellas.</p>
        </div>

        {/* View toggles & filter buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <button
            onClick={() => setShowMobileFilters(true)}
            className="lg:hidden flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm hover:text-accent font-semibold"
          >
            <FiSliders /> Filters
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg border ${viewMode === 'grid' ? 'border-accent text-accent bg-accent/5' : 'border-slate-800 text-slate-400 bg-slate-900/40'} transition-all`}
            >
              <FiGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg border ${viewMode === 'list' ? 'border-accent text-accent bg-accent/5' : 'border-slate-800 text-slate-400 bg-slate-900/40'} transition-all`}
            >
              <FiList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-8 items-start">
        
        {/* ========================================================
            SIDEBAR FILTERS (Desktop)
           ======================================================== */}
        <aside className="hidden lg:block w-64 flex-shrink-0 bg-slate-950/40 border border-slate-900 rounded-2xl p-6 glass sticky top-28">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-200 text-sm uppercase tracking-wider flex items-center gap-1">
              <FiSliders className="w-4 h-4" /> Filters
            </h3>
            <button onClick={handleResetFilters} className="text-xs font-bold text-rose-400 hover:text-rose-300">
              Reset All
            </button>
          </div>

          <div className="flex flex-col gap-6">
            
            {/* Category Filter */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-3">Category</h4>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleFilterChange('category', '')}
                  className={`text-left text-sm py-0.5 transition-colors ${!filters.category ? 'text-accent font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleFilterChange('category', cat.id)}
                    className={`text-left text-sm py-0.5 transition-colors capitalize ${filters.category === cat.id ? 'text-accent font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-3">Price Range</h4>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:border-accent text-slate-200"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                />
                <span className="text-slate-600">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:border-accent text-slate-200"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                />
              </div>
            </div>

            {/* Sorting Selection */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-3">Sort By</h4>
              <select
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:border-accent text-slate-200 cursor-pointer"
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <option value="best-selling">Best Selling</option>
                <option value="newest">Newest</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {/* Windproof Rating */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-3">Windproof Rating</h4>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                className="w-full accent-accent bg-slate-850 h-1 rounded-lg cursor-pointer"
                value={filters.windproofRating || 0}
                onChange={(e) => handleFilterChange('windproofRating', e.target.value)}
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1.5 font-semibold">
                <span>Any</span>
                <span>Rating: {filters.windproofRating || '0'}+</span>
                <span>10/10</span>
              </div>
            </div>

          </div>
        </aside>

        {/* ========================================================
            PRODUCTS LISTING
           ======================================================== */}
        <div className="flex-grow">
          {loading ? (
            <div className="flex items-center justify-center min-h-[50vh]">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-accent"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="glass border border-slate-900 rounded-3xl p-12 text-center">
              <h3 className="text-lg font-bold text-slate-300">No Rain Shields Found</h3>
              <p className="text-xs text-slate-500 mt-2">Try adjusting your filters or query search term.</p>
              <button
                onClick={handleResetFilters}
                className="mt-6 bg-accent/10 border border-accent/20 hover:bg-accent/20 text-accent font-bold px-6 py-2.5 rounded-full text-xs transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                /* List View */
                <div className="flex flex-col gap-6">
                  {products.map(p => (
                    <div
                      key={p.id}
                      className="glass rounded-2xl overflow-hidden border border-slate-900 p-5 flex flex-col md:flex-row gap-6 hover:border-slate-800 transition-all duration-300"
                    >
                      <Link to={`/product/${p.id}`} className="w-full md:w-48 aspect-square rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      </Link>
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-accent tracking-wider">{p.brand}</span>
                          <h3 className="text-xl font-bold text-slate-200 mt-1"><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
                          <p className="text-slate-400 text-xs mt-2 leading-relaxed">{p.description}</p>
                        </div>
                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-900/60">
                          <span className="text-xl font-extrabold text-slate-200">${(p.salePrice || p.price).toFixed(2)}</span>
                          <Link
                            to={`/product/${p.id}`}
                            className="bg-accent/10 border border-accent/30 hover:bg-accent hover:text-slate-950 text-accent font-bold px-5 py-2 rounded-xl text-xs transition-all"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-12">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i + 1)}
                      className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all ${currentPage === i + 1 ? 'border-accent text-accent bg-accent/5' : 'border-slate-800 text-slate-400 bg-slate-900/60 hover:text-slate-200'}`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>

      {/* ========================================================
          MOBILE DRAWER FILTERS
         ======================================================== */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm lg:hidden">
          <div className="w-full max-w-xs bg-slate-900 h-full p-6 shadow-premium overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-200 text-base uppercase tracking-wider">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)} className="p-2 text-slate-400 hover:text-white">
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col gap-6">
                {/* Categories */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Category</h4>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => { handleFilterChange('category', ''); setShowMobileFilters(false); }}
                      className={`text-left text-sm py-1 capitalize ${!filters.category ? 'text-accent font-bold' : 'text-slate-400'}`}
                    >
                      All
                    </button>
                    {categories.map(c => (
                      <button
                        key={c.id}
                        onClick={() => { handleFilterChange('category', c.id); setShowMobileFilters(false); }}
                        className={`text-left text-sm py-1 capitalize ${filters.category === c.id ? 'text-accent font-bold' : 'text-slate-400'}`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Price */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Price Range</h4>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowMobileFilters(false)}
              className="w-full bg-accent text-slate-950 font-bold py-3 rounded-xl mt-6 text-sm"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Shop;
