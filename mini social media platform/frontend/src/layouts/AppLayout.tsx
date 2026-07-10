import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { API } from '../api/axios';
import { Profile } from '../types';
import {
  Home,
  Bell,
  MessageSquare,
  Bookmark,
  LogOut,
  Sun,
  Moon,
  Shield,
  User as UserIcon,
  Compass,
  Menu,
  X,
} from 'lucide-react';

export default function AppLayout() {
  const { user, profile, logout, toggleTheme, theme } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suggested, setSuggested] = useState<Profile[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const suggestRes = await API.get('/follow/suggested');
        setSuggested(suggestRes.data.suggested);

        const notifyRes = await API.get('/notifications');
        const unread = notifyRes.data.notifications.filter((n: any) => !n.read).length;
        setUnreadNotifications(unread);
      } catch (err) {
        console.error('Error fetching sidebar data:', err);
      }
    };
    fetchSidebarData();
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Feed', path: '/feed', icon: Home },
    { name: 'Explore', path: '/explore', icon: Compass },
    {
      name: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
    { name: 'Bookmarks', path: '/bookmarks', icon: Bookmark },
    { name: 'Profile', path: `/profile/${profile?.username}`, icon: UserIcon },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin Dashboard', path: '/admin', icon: Shield });
  }

  return (
    <div className="min-h-screen bg-[#0B0A0F] text-foreground flex justify-center relative overflow-hidden select-none">
      {/* Dynamic Background Glow orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-pink-500/10 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-7xl flex relative z-10">
        
        {/* ==================== LEFT FLOATING SIDEBAR (DESKTOP) ==================== */}
        <aside className="hidden md:flex flex-col justify-between w-64 lg:w-72 h-screen sticky top-0 border-r border-white/5 p-6 bg-[#13111A]/40 backdrop-blur-xl">
          <div className="flex flex-col gap-8">
            {/* Logo */}
            <Link to="/feed" className="flex items-center gap-3 px-2">
              <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-purple-500/20">
                V
              </span>
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-white leading-none">VibeSpace</span>
                <span className="text-[9px] text-muted tracking-widest uppercase font-semibold mt-1">Creator Hub</span>
              </div>
            </Link>

            {/* Navigation links */}
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 group border border-transparent ${
                      isActive
                        ? 'bg-white/5 border-white/10 text-white font-semibold'
                        : 'hover:bg-white/5 text-muted hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${isActive ? 'text-purple-400' : 'text-muted'}`} />
                      <span className="text-xs tracking-wide font-medium">{link.name}</span>
                    </div>
                    {link.badge !== undefined && (
                      <span className="bg-gradient-to-r from-indigo-500 to-pink-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full shadow-[0_0_8px_rgba(217,70,239,0.3)]">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Profile Card & Controls */}
          <div className="flex flex-col gap-4 border-t border-white/5 pt-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-3">
                <img
                  src={profile?.avatar ? `http://localhost:5000${profile.avatar}` : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
                  alt="avatar"
                  className="w-8.5 h-8.5 rounded-xl object-cover border border-white/10"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold truncate leading-tight text-white">{profile?.fullName}</span>
                  <span className="text-[9px] text-muted truncate">@{user?.username}</span>
                </div>
              </div>
              
              <button
                onClick={toggleTheme}
                className="w-7 h-7 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted hover:text-foreground transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-yellow-400" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/10 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </aside>

        {/* ==================== MAIN CONTENT AREA ==================== */}
        <main className="flex-1 min-w-0 border-r border-white/5 min-h-screen pb-16 md:pb-0 bg-[#0B0A0F]/30 relative">
          
          {/* Mobile Header */}
          <header className="md:hidden flex items-center justify-between h-14 px-4 border-b border-white/5 bg-[#0B0A0F]/90 backdrop-blur-md z-40 sticky top-0">
            <Link to="/feed" className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white font-black text-lg shadow-md shadow-purple-500/20">
                V
              </span>
              <span className="text-xs font-bold tracking-tight text-white uppercase">VibeSpace</span>
            </Link>
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-muted hover:text-foreground">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </header>

          <Outlet />
        </main>

        {/* ==================== RIGHT PANEL ==================== */}
        <aside className="hidden lg:flex flex-col gap-6 w-80 p-6 sticky top-0 h-screen overflow-y-auto">
          
          {/* Node Suggestions */}
          <div className="bg-[#13111A]/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-4">
            <h3 className="text-[10px] font-bold tracking-wider text-purple-400 uppercase">Suggested Creators</h3>
            {suggested.length === 0 ? (
              <p className="text-xs text-muted">No suggestions.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {suggested.map((s) => (
                  <div key={s._id} className="flex items-center justify-between gap-2 text-xs">
                    <Link to={`/profile/${s.username}`} className="flex items-center gap-2.5 min-w-0 hover:underline">
                      <img
                        src={s.avatar ? `http://localhost:5000${s.avatar}` : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
                        alt={s.username}
                        className="w-7 h-7 rounded-lg object-cover"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold truncate leading-none text-white">{s.fullName}</span>
                        <span className="text-[8px] text-muted truncate mt-0.5">@{s.username}</span>
                      </div>
                    </Link>
                    <button
                      onClick={async () => {
                        try {
                          await API.post(`/follow/${s.userId}`);
                          setSuggested(suggested.filter((item) => item.userId !== s.userId));
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="text-[9px] font-bold text-purple-400 hover:underline"
                    >
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Premium Footer */}
          <div className="px-4 text-[9px] text-muted leading-relaxed uppercase tracking-wider">
            <p>© 2026 VibeSpace Platform. Built with frosted glassmorphism & Inter typography.</p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm">
            <div className="fixed right-0 top-0 bottom-0 w-64 bg-[#0B0A0F] border-l border-white/5 p-6 flex flex-col justify-between shadow-2xl">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[9px] tracking-widest text-muted uppercase">Navigation</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-muted hover:text-foreground">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-2">
                  {navLinks.map((link) => {
                    const isActive = location.pathname === link.path;
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition-all ${
                          isActive ? 'bg-white/5 text-white border border-white/10 font-semibold' : 'text-muted hover:text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4" />
                          <span className="text-xs uppercase tracking-wide">{link.name}</span>
                        </div>
                        {link.badge && (
                          <span className="bg-gradient-to-r from-indigo-500 to-pink-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-4 border-t border-white/5 pt-4">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-red-500 font-medium hover:bg-red-500/10 rounded-xl"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-xs uppercase tracking-wide">Log out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile bottom nav bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 border-t border-white/5 bg-[#0B0A0F]/95 backdrop-blur-md z-40 flex items-center justify-around select-none">
          {navLinks.slice(0, 5).map((link) => {
            const isActive = location.pathname === link.path;
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex flex-col items-center justify-center p-2 relative ${
                  isActive ? 'text-purple-400' : 'text-muted'
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.badge && (
                  <span className="absolute top-1 right-2 bg-gradient-to-r from-indigo-500 to-pink-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
