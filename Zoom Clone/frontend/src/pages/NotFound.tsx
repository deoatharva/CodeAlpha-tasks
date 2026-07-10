import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Shared/Button';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[30%] left-[20%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      
      <div className="z-10 max-w-md">
        <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/35 inline-block mb-6 shadow-xl animate-bounce-slow">
          <HelpCircle className="w-16 h-16 text-blue-400 stroke-[1.5]" />
        </div>
        <h1 className="text-6xl font-extrabold text-white tracking-tight">404</h1>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">Page Not Found</h2>
        <p className="text-sm text-slate-400 mt-2 mb-8 leading-relaxed">
          The room link or page path you requested does not exist or has expired. Let's get you back to safety.
        </p>
        <Button
          onClick={() => navigate('/dashboard')}
          icon={<ArrowLeft className="w-4 h-4 mr-1" />}
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
export default NotFound;
