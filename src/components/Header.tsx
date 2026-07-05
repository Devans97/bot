import React from 'react';
import { BotStatus } from '../types';
import { Terminal, Radio, ShieldCheck, Sparkles, Send, RefreshCw, Layers } from 'lucide-react';

interface HeaderProps {
  status: BotStatus | null;
  activeTab: 'dispatch' | 'history' | 'settings' | 'api-docs';
  setActiveTab: (tab: 'dispatch' | 'history' | 'settings' | 'api-docs') => void;
  onRefreshStatus: () => void;
}

export const Header: React.FC<HeaderProps> = ({ status, activeTab, setActiveTab, onRefreshStatus }) => {
  const isOnline = status?.state === 'online';
  const isConnecting = status?.state === 'connecting';

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-sans">
                Nexora <span className="text-indigo-400">Discord Bot Hub</span>
              </h1>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                discord.js v14
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Autonomous Lead Dispatch & Rich Embed Engine
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setActiveTab('dispatch')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'dispatch'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Lead Dispatcher
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Dispatch Feed
          </button>
          <button
            onClick={() => setActiveTab('api-docs')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'api-docs'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            API & Webhooks
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Bot Connection
          </button>
        </nav>

        {/* Live Status Indicator */}
        <div className="flex items-center gap-3">
          <div 
            onClick={() => setActiveTab('settings')}
            className={`cursor-pointer flex items-center gap-2.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
              isOnline
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                : isConnecting
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {isOnline && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                isOnline ? 'bg-emerald-400' : isConnecting ? 'bg-amber-400' : 'bg-rose-400'
              }`}></span>
            </span>
            <span>
              {isOnline
                ? `Online (@${status?.botUsername || 'bot'})`
                : isConnecting
                ? 'Connecting to Discord...'
                : 'Bot Offline / Standby'}
            </span>
          </div>

          <button
            onClick={onRefreshStatus}
            title="Refresh Status"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
