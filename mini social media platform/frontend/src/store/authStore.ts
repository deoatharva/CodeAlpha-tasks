import { create } from 'zustand';
import { User, Profile } from '../types';
import { API } from '../api/axios';

interface AuthState {
  user: User | null;
  profile: Profile | null;
  accessToken: string | null;
  theme: 'light' | 'dark';
  setAuth: (user: User, profile: Profile, token: string) => void;
  setAccessToken: (token: string) => void;
  updateProfile: (profile: Profile) => void;
  logout: () => Promise<void>;
  toggleTheme: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  accessToken: null,
  theme: 'dark', // Dark mode by default for premium feel!

  setAuth: (user, profile, token) => {
    set({ user, profile, accessToken: token });
  },

  setAccessToken: (token) => {
    set({ accessToken: token });
  },

  updateProfile: (profile) => {
    set({ profile });
  },

  logout: async () => {
    try {
      await API.post('/auth/logout');
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      set({ user: null, profile: null, accessToken: null });
    }
  },

  toggleTheme: () => {
    const currentTheme = get().theme;
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Manage class on body/html
    const root = window.document.documentElement;
    root.classList.remove(currentTheme);
    root.classList.add(nextTheme);
    localStorage.setItem('theme', nextTheme);

    set({ theme: nextTheme });
  },

  initialize: () => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const themeToUse = savedTheme || 'dark';
    
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(themeToUse);
    
    set({ theme: themeToUse });
  },
}));
