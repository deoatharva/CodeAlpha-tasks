import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useSocketStore } from './store/socketStore';
import { API } from './api/axios';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import ProfilePage from './pages/Profile';
import Explore from './pages/Explore';
import NotificationsPage from './pages/Notifications';
import ChatPage from './pages/Chat';
import BookmarksPage from './pages/Bookmarks';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

// Layouts
import AppLayout from './layouts/AppLayout';

export default function App() {
  const { user, accessToken, setAuth, initialize } = useAuthStore();
  const { connectSocket, disconnectSocket } = useSocketStore();
  const [loading, setLoading] = useState(true);

  // Initialize theme & attempt session recovery
  useEffect(() => {
    initialize();

    const recoverSession = async () => {
      try {
        // Request a new access token via refresh token cookie
        const { data } = await API.post('/auth/refresh');
        const token = data.accessToken;

        const res = await API.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAuth(res.data.user, res.data.profile, token);
      } catch (err) {
        console.log('No active session found (refresh failed)');
      } finally {
        setLoading(false);
      }
    };

    recoverSession();
  }, [initialize, setAuth]);

  // Connect socket when accessToken changes
  useEffect(() => {
    if (accessToken) {
      connectSocket(accessToken);
    } else {
      disconnectSocket();
    }
    return () => {
      disconnectSocket();
    };
  }, [accessToken, connectSocket, disconnectSocket]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-muted font-medium animate-pulse">Initializing VibeNet...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={!user ? <Landing /> : <Navigate to="/feed" />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/feed" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/feed" />} />

        {/* Private Layout Routes */}
        <Route element={user ? <AppLayout /> : <Navigate to="/" />}>
          <Route path="/feed" element={<Feed />} />
          <Route path="/profile/:username" element={<ProfilePage />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/messages" element={<ChatPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/feed" />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
