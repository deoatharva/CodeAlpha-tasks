import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, User, Mail, ShieldCheck } from 'lucide-react';
import type { RootState } from '../redux/store';

import { Button } from '../components/Shared/Button';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-blue-500/5 rounded-full blur-[100px]" />

      <div className="w-full max-w-md z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/dashboard')}
          icon={<ArrowLeft className="w-4 h-4 mr-1" />}
          className="mb-6"
        >
          Back to Dashboard
        </Button>

        <div className="glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="text-center mb-8 flex flex-col items-center">
            <img
              src={user?.avatar || 'https://ui-avatars.com/api/?name=User'}
              alt={user?.name}
              className="w-24 h-24 rounded-full border-2 border-blue-500/40 shadow-xl mb-4"
            />
            <h2 className="text-2xl font-bold text-white tracking-tight">{user?.name}</h2>
            <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mt-1">CollabHub Collaborator</p>
          </div>

          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center gap-3">
              <User className="w-5 h-5 text-slate-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Full Name</div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">{user?.name}</div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Email Address</div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">{user?.email}</div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-slate-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">User Role</div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">Authorized Member</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
