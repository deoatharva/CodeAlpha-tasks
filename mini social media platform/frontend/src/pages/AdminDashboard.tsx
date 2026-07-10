import { useQuery } from '@tanstack/react-query';
import { API } from '../api/axios';
import {
  Users,
  FileText,
  MessageCircle,
  Heart,
  TrendingUp,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function AdminDashboard() {
  const { data: analyticsData, isLoading, isError } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: async () => {
      const { data } = await API.get('/admin/analytics');
      return data.analytics;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError || !analyticsData) {
    return (
      <div className="p-8 text-center text-red-500 font-sans">
        <p className="font-bold text-lg">ACCESS DENIED</p>
        <p className="text-xs text-muted mt-1">Credential privileges invalid for admin access console.</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Identity Nodes', value: analyticsData.totalUsers, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-white/5' },
    { title: 'Decks Compiled', value: analyticsData.totalPosts, icon: FileText, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-white/5' },
    { title: 'Logs Appended', value: analyticsData.totalComments, icon: MessageCircle, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-white/5' },
    { title: 'Likes Sync', value: analyticsData.totalLikes, icon: Heart, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-white/5' },
  ];

  return (
    <div className="py-6 max-w-4xl mx-auto px-6 flex flex-col gap-6 font-sans">
      {/* Title */}
      <div>
        <h2 className="text-sm font-extrabold flex items-center gap-2 uppercase tracking-wider text-white">
          <Activity className="w-4 h-4 text-purple-400" />
          <span>System Console Logs</span>
        </h2>
        <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-wider">Real-time data architecture and volume metrics</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className={`bg-[#13111A]/40 border ${card.border} rounded-2xl p-4 flex items-center justify-between shadow-sm backdrop-blur-lg`}>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[9px] text-muted font-bold uppercase tracking-widest leading-none">{card.title}</span>
                <span className="text-lg font-black truncate text-white mt-1">{card.value}</span>
              </div>
              <div className={`w-9 h-9 rounded-xl ${card.bg} ${card.color} flex items-center justify-center flex-shrink-0 border border-white/5`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts graph panel */}
      <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-5 shadow-md flex flex-col gap-4 backdrop-blur-lg">
        <div>
          <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            <span>Node Activity Stream (7D)</span>
          </h3>
          <p className="text-[9px] text-slate-500 mt-1 uppercase font-bold tracking-wider">Compilation graph for new decks and comments</p>
        </div>

        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analyticsData.dailyStats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPosts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorComments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={9} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={9} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#13111A',
                  borderColor: 'rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  fontSize: '10px',
                  color: 'white',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              <Area type="monotone" dataKey="posts" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorPosts)" name="Decks" strokeWidth={2} />
              <Area type="monotone" dataKey="comments" stroke="#ec4899" fillOpacity={1} fill="url(#colorComments)" name="Logs" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
