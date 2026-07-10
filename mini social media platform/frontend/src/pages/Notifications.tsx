import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '../api/axios';
import { Notification } from '../types';
import { Bell, Heart, MessageCircle, UserPlus, Check, Loader2 } from 'lucide-react';

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  // Fetch Notifications
  const { data: notifyData, isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await API.get('/notifications');
      return data.notifications as Notification[];
    },
  });

  // Mark all read mutation
  const readAllMutation = useMutation({
    mutationFn: async () => {
      await API.put('/notifications/read-all');
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-red-500 fill-red-500" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-purple-400 fill-purple-400/10" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-indigo-400" />;
      default:
        return <Bell className="w-4 h-4 text-muted" />;
    }
  };

  return (
    <div className="py-6 max-w-2xl mx-auto px-6 flex flex-col gap-6 font-sans">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-sm font-extrabold flex items-center gap-2 uppercase tracking-wider text-white">
          <Bell className="w-4 h-4 text-purple-400" />
          <span>Notifications</span>
        </h2>
        {notifyData && notifyData.length > 0 && (
          <button
            onClick={() => readAllMutation.mutate()}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-white/5 bg-[#13111A]/40 hover:bg-white/5 rounded-xl text-[10px] font-bold uppercase tracking-wider text-white transition-colors"
          >
            {readAllMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : !notifyData || notifyData.length === 0 ? (
        <div className="bg-[#13111A]/40 border border-white/5 rounded-3xl p-10 text-center text-muted backdrop-blur-lg">
          <Bell className="w-8 h-8 text-white/10 mx-auto mb-3" />
          <p className="font-semibold text-sm text-white/60">Clean Inbox!</p>
          <p className="text-xs mt-1 text-slate-500">You have no notifications yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {notifyData.map((n) => (
            <div
              key={n._id}
              className={`flex items-start gap-4 p-4 border rounded-2xl transition-all ${
                n.read
                  ? 'bg-[#13111A]/20 border-white/5 text-slate-400'
                  : 'bg-[#13111A]/50 border-purple-500/20 text-white font-medium shadow-sm backdrop-blur-md'
              }`}
            >
              <div className="mt-0.5">{getNotificationIcon(n.type)}</div>
              <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                <p className="text-xs leading-normal font-light">{n.message}</p>
                <span className="text-[9px] text-slate-550 mt-1 uppercase font-bold tracking-wider">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
              {!n.read && (
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 flex-shrink-0 mt-2" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
