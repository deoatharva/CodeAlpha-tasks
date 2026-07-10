import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings as SettingsIcon, Shield, Sliders, Volume2 } from 'lucide-react';
import { Button } from '../components/Shared/Button';

export const Settings: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-500/5 rounded-full blur-[100px]" />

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
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
            <SettingsIcon className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">App Settings</h2>
          </div>

          <div className="space-y-6">
            {/* Audio Settings */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-slate-500" />
                Media Preferences
              </h3>
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Echo Cancellation</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Noise Suppression</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Active</span>
                </div>
              </div>
            </div>

            {/* Connection settings */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-slate-500" />
                WebRTC Network STUN Config
              </h3>
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800/80 space-y-2 text-xs font-mono text-slate-400">
                <div className="truncate">stun:stun.l.google.com:19302</div>
                <div className="truncate">stun:stun1.l.google.com:19302</div>
                <div className="truncate">stun:stun2.l.google.com:19302</div>
              </div>
            </div>

            {/* Layout preference */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-slate-500" />
                Workspace Layout
              </h3>
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800/80">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>Theme Mode</span>
                  <span className="text-slate-400">Deep Dark (Default)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Settings;
