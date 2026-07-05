import React, { useState } from 'react';
import { LeadData, EnrichedLeadData } from '../types';
import { EmbedPreview } from './EmbedPreview';
import { Send, Sparkles, CheckCircle2, AlertTriangle, Loader2, RefreshCw, Eye } from 'lucide-react';

interface LeadDispatcherFormProps {
  onDispatchSuccess: (result: EnrichedLeadData) => void;
}

export const LeadDispatcherForm: React.FC<LeadDispatcherFormProps> = ({ onDispatchSuccess }) => {
  const [formData, setFormData] = useState<LeadData>({
    name: 'Sarah Jenkins',
    company: 'Hyperion Analytics',
    email: 's.jenkins@hyperion.data',
    phone: '+1 (312) 880-4920',
    budget: '$35,000 - $60,000',
    timeline: 'Within 4 weeks',
    projectType: 'Discord Bot & Live Telemetry Hub',
    message: 'Looking for a custom discord.js v14 bot to ingest webhooks from our SaaS signup flow and post formatted embed notifications into our executive #new-leads channel.'
  });

  const [loading, setLoading] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [lastResponse, setLastResponse] = useState<{
    success: boolean;
    status: string;
    message: string;
    discordResult?: any;
    aiAnalysis?: any;
  } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleGenerateSample = async () => {
    setGeneratingAi(true);
    setLastResponse(null);
    try {
      const res = await fetch('/api/ai/generate-sample', { method: 'POST' });
      const data = await res.json();
      if (data && data.lead) {
        setFormData(data.lead);
      }
    } catch (err) {
      console.error('Failed to generate sample lead:', err);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLastResponse(null);

    try {
      const res = await fetch('/api/discord/new-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      setLastResponse(data);

      if (data.enrichedLead) {
        onDispatchSuccess(data.enrichedLead);
      }
    } catch (err: any) {
      setLastResponse({
        success: false,
        status: 'failed',
        message: err.message || 'Network error connecting to Express server.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Form Input */}
      <div className="lg:col-span-6 bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-indigo-400" />
              Dispatch Lead to Discord
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Sends JSON payload to <code className="text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded text-[11px]">POST /api/discord/new-lead</code>
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateSample}
            disabled={generatingAi || loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-all disabled:opacity-50"
          >
            {generatingAi ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            AI Sample Lead
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Contact Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Sarah Jenkins"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. Hyperion Analytics"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. sarah@hyperion.data"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. +1 (312) 880-4920"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Estimated Budget
              </label>
              <select
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="$10,000 - $25,000">$10,000 - $25,000</option>
                <option value="$25,000 - $50,000">$25,000 - $50,000</option>
                <option value="$50,000 - $100,000">$50,000 - $100,000</option>
                <option value="$100,000+ Enterprise">$100,000+ Enterprise</option>
                <option value="Undisclosed / Flexible">Undisclosed / Flexible</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Target Timeline
              </label>
              <input
                type="text"
                name="timeline"
                value={formData.timeline}
                onChange={handleChange}
                placeholder="e.g. 4 weeks / Q3"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Project Type
              </label>
              <input
                type="text"
                name="projectType"
                value={formData.projectType}
                onChange={handleChange}
                placeholder="e.g. Discord Bot Hub"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Project Requirements / Message
            </label>
            <textarea
              name="message"
              rows={3}
              value={formData.message}
              onChange={handleChange}
              placeholder="Describe the technical scope and goals..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none leading-relaxed"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Dispatching to Discord (#new-leads)...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Dispatch Lead Embed (POST /api/discord/new-lead)
                </>
              )}
            </button>
          </div>
        </form>

        {/* Dispatch Result Feedback */}
        {lastResponse && (
          <div className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
            lastResponse.status === 'sent'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : lastResponse.status === 'simulated'
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                {lastResponse.status === 'sent' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                {lastResponse.status === 'simulated' && <Eye className="w-4 h-4 text-indigo-400" />}
                {lastResponse.status === 'failed' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                {lastResponse.status === 'sent'
                  ? 'HTTP 200 OK — Rich Embed Delivered to Discord!'
                  : lastResponse.status === 'simulated'
                  ? 'HTTP 200 OK — Embed Simulated & Stored (Bot Standby Mode)'
                  : 'HTTP 200 OK — Dispatch Recorded with Delivery Warning'}
              </span>
              <span className="font-mono text-[10px] bg-slate-950/60 px-2 py-0.5 rounded border border-slate-700/50">
                STATUS: {lastResponse.status?.toUpperCase()}
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {lastResponse.message}
            </p>
            {lastResponse.discordResult && (
              <div className="text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-700/40 flex flex-wrap gap-4">
                <span>Message ID: <code className="text-white">{lastResponse.discordResult.messageId}</code></span>
                <span>Channel: <code className="text-emerald-400">#{lastResponse.discordResult.channelName}</code></span>
                <span>Server: <code className="text-indigo-300">{lastResponse.discordResult.guildName}</code></span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Live Embed Preview */}
      <div className="lg:col-span-6 space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            Live Discord Channel Preview (#new-leads)
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            Footer: Nexora HQ • Auto-Timestamp
          </span>
        </div>
        <EmbedPreview lead={formData} aiAnalysis={lastResponse?.aiAnalysis} />
      </div>
    </div>
  );
};
