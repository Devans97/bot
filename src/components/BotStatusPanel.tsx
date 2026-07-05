import React, { useState } from 'react';
import { BotStatus } from '../types';
import { Radio, Key, Hash, ShieldCheck, AlertCircle, CheckCircle, RefreshCw, Server, Terminal, ExternalLink } from 'lucide-react';

interface BotStatusPanelProps {
  status: BotStatus | null;
  onRefresh: () => void;
}

export const BotStatusPanel: React.FC<BotStatusPanelProps> = ({ status, onRefresh }) => {
  const [tokenInput, setTokenInput] = useState('');
  const [channelIdInput, setChannelIdInput] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnecting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/bot/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: tokenInput || undefined,
          channelId: channelIdInput || undefined
        })
      });
      const data = await res.json();
      setFeedback(data);
      if (data.success) {
        setTokenInput(''); // Clear masked field on success
        setTimeout(onRefresh, 1500);
      }
    } catch (err: any) {
      setFeedback({ success: false, message: err.message || 'Connection attempt failed' });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await fetch('/api/bot/disconnect', { method: 'POST' });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const isOnline = status?.state === 'online';

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner: Status Overview */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shrink-0 ${
            isOnline
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25'
              : 'bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400 border border-slate-700'
          }`}>
            <Radio className={`w-7 h-7 ${isOnline ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white font-sans">
                {isOnline ? `Online: @${status?.botUsername || 'NexoraBot'}` : 'Bot Offline / Standby'}
              </h2>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono uppercase font-semibold border ${
                isOnline
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {status?.state || 'offline'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {isOnline
                ? `Active across ${status?.guilds.length || 0} Discord servers. Listening for POST /api/discord/new-lead webhooks.`
                : 'Configure BOT_TOKEN in .env or connect dynamically below to start posting live embeds.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {isOnline && (
            <button
              onClick={handleDisconnect}
              className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-medium transition-all"
            >
              Disconnect Bot
            </button>
          )}
          <button
            onClick={onRefresh}
            className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Telemetry
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Card: Connection Configuration */}
        <div className="md:col-span-7 bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-indigo-400" />
              Runtime Bot Configuration
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Required: Read <code className="text-indigo-300">BOT_TOKEN</code> from environment variables or provide token below. Never commit real tokens to code repositories.
            </p>
          </div>

          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Discord Bot Token (discord.js v14)</span>
                {status?.configuredToken && (
                  <span className="text-[10px] text-emerald-400 font-mono">● Token Configured in Memory/Env</span>
                )}
              </label>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={status?.configuredToken ? '•••••••••••••••••••••••••••••••••••••••••••••••••' : 'Paste Discord Bot Token (MTEy... or MTMy...)'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Target Channel ID (#new-leads) — Optional</span>
                <span className="text-[10px] text-slate-500 font-normal">Auto-discovers by name if blank</span>
              </label>
              <input
                type="text"
                value={channelIdInput}
                onChange={(e) => setChannelIdInput(e.target.value)}
                placeholder={status?.configuredChannelId || 'e.g. 123456789012345678'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={connecting}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {connecting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Authenticating via Gateway API...
                </>
              ) : (
                <>
                  <Server className="w-3.5 h-3.5" />
                  Connect / Update Discord Gateway Session
                </>
              )}
            </button>
          </form>

          {feedback && (
            <div className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              feedback.success
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              {feedback.success ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {status?.lastError && !feedback && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Gateway Notice:</span>
                {status.lastError}
              </div>
            </div>
          )}
        </div>

        {/* Right Card: Connected Guilds & Channel Auto-Discovery */}
        <div className="md:col-span-5 bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            Connected Guilds ({status?.guilds.length || 0})
          </h3>
          <p className="text-xs text-slate-400">
            When <code className="text-indigo-300">POST /api/discord/new-lead</code> executes, the bot searches these guilds for <code className="text-emerald-400">#new-leads</code>.
          </p>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {!status?.guilds || status.guilds.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/50 rounded-xl border border-slate-800/80 text-slate-500 text-xs space-y-2">
                <Terminal className="w-6 h-6 mx-auto text-slate-600" />
                <p>No active server sessions found.</p>
                <p className="text-[11px] text-slate-600">Ensure bot token is online and invited to at least one Discord server.</p>
              </div>
            ) : (
              status.guilds.map(g => (
                <div key={g.id} className="bg-slate-950 rounded-xl border border-slate-800/80 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white truncate max-w-[180px]">{g.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {g.memberCount} members
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-900">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-slate-500" />
                      Target Channel:
                    </span>
                    {g.leadsChannelFound ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1 font-mono text-[11px]">
                        <CheckCircle className="w-3 h-3" />
                        #{g.leadsChannelFound.name}
                      </span>
                    ) : (
                      <span className="text-amber-400 font-mono text-[10px]">
                        ⚠️ #new-leads not found
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Invite Instruction Box */}
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3.5 text-xs text-indigo-200 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-indigo-300">
              <ExternalLink className="w-3.5 h-3.5" />
              Quick Setup Guide
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              1. Create bot application at <a href="https://discord.com/developers/applications" target="_blank" rel="noreferrer" className="underline text-indigo-400">discord.com/developers</a>.<br/>
              2. Enable <b>Message Content Intent</b> under Bot settings.<br/>
              3. Create text channel named <code className="text-white">#new-leads</code> in your Discord server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
