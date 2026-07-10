import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  products: [],
  categories: [],
  suggestions: [],
  recommendations: [],
  currentProduct: null,
  totalCount: 0,
  totalPages: 1,
  currentPage: 1,
  filters: {
    category: '',
    minPrice: '',
    maxPrice: '',
    brand: '',
    color: '',
    size: '',
    windproofRating: '',
    waterproofRating: '',
    rating: '',
    search: '',
    sort: 'best-selling'
  },
  loading: false,
  error: null
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    productsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    productsSuccess: (state, action) => {
      state.loading = false;
      state.products = action.payload.products;
      state.totalCount = action.payload.totalCount;
      state.totalPages = action.payload.totalPages;
      state.currentPage = action.payload.currentPage;
    },
    productsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    categoriesSuccess: (state, action) => {
      state.categories = action.payload;
    },
    currentProductSuccess: (state, action) => {
      state.loading = false;
      state.currentProduct = action.payload;
    },
    suggestionsSuccess: (state, action) => {
      state.suggestions = action.payload;
    },
    recommendationsSuccess: (state, action) => {
      state.recommendations = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        ...initialState.filters,
        search: state.filters.search // Retain active search if resetting filters
      };
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
      state.recommendations = [];
    }
  }
});

export const {
  productsStart,
  productsSuccess,
  productsFailure,
  categoriesSuccess,
  currentProductSuccess,
  suggestionsSuccess,
  recommendationsSuccess,
  setFilters,
  resetFilters,
  clearCurrentProduct
} = productSlice.actions;

export default productSlice.reducer;
