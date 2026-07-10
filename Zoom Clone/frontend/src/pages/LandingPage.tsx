import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, MessagesSquare, Layout, ShieldAlert, ArrowRight, Share2, HelpCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { Button } from '../components/Shared/Button';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  const features = [
    {
      icon: <Video className="w-6 h-6 text-blue-500" />,
      title: "HD Video Conferencing",
      desc: "Full-mesh peer-to-peer WebRTC video calling with echo cancellation and high frame rates."
    },
    {
      icon: <Layout className="w-6 h-6 text-indigo-500" />,
      title: "Collaborative Whiteboard",
      desc: "Miro-style sync canvas with line drawing, text annotations, undo/redo stacks, and colors."
    },
    {
      icon: <MessagesSquare className="w-6 h-6 text-purple-500" />,
      title: "Real-Time Group Chat",
      desc: "Public rooms and encrypted private direct messaging with instant typing indicators."
    },
    {
      icon: <Share2 className="w-6 h-6 text-emerald-500" />,
      title: "Seamless Screen Sharing",
      desc: "Share your desktop, windows, or single browser tabs with high clarity and low latency."
    },
    {
      icon: <ShieldAlert className="w-6 h-6 text-amber-500" />,
      title: "Secure Meeting Rooms",
      desc: "Passcode protections, host lobby locks, and dynamic kicking features to keep sessions safe."
    },
    {
      icon: <HelpCircle className="w-6 h-6 text-pink-500" />,
      title: "Instant File Sharing",
      desc: "Drag-and-drop file uploads for PDFs, images, and documents, stored securely."
    }
  ];

  return (
    <div className="relative min-h-screen bg-dark-900 overflow-hidden flex flex-col justify-between">
      {/* Decorative Radial Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]" />

      {/* Header / Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl">
            <Video className="w-6 h-6 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent font-sans">
            CollabHub
          </span>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button variant="primary" onClick={() => navigate('/register')}>
                Sign Up
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center text-center z-10 flex-grow justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/5 text-blue-400 text-xs font-semibold mb-6 animate-pulse">
          <span>✨ College BSc IT / MCA Final Year Project</span>
        </div>

        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight font-sans text-white mb-6">
          Next-Generation{' '}
          <span className="bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Real-Time Collaboration
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 font-light leading-relaxed">
          Experience seamless high-definition meetings integrated with collaborative whiteboard canvases, live chat, and instant file sharing. Built entirely with WebRTC, React, and Socket.io.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-20 justify-center">
          <Button
            size="lg"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            icon={<ArrowRight className="w-5 h-5 ml-1" />}
          >
            Start Collaborating
          </Button>
          <a href="#features">
            <Button size="lg" variant="secondary">
              Explore Features
            </Button>
          </a>
        </div>

        {/* Feature Grid */}
        <section id="features" className="w-full py-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">All-In-One Unified Suite</h2>
            <p className="text-slate-400">Everything you need to host presentations, classes, and code reviews</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl glass-card hover:border-blue-500/30 transition-all duration-300 group">
                <div className="bg-slate-800/80 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/60 py-6 text-center z-10 bg-dark-900/50">
        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} CollabHub Platform. Developed for BSc IT / MCA Presentation. Runnable locally.
        </p>
      </footer>
    </div>
  );
};
export default LandingPage;
