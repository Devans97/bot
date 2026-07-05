import React, { useState } from 'react';
import { EnrichedLeadData } from '../types';
import { EmbedPreview } from './EmbedPreview';
import { CheckCircle2, Eye, AlertTriangle, Clock, Hash, ChevronDown, ChevronUp, Sparkles, RefreshCw } from 'lucide-react';

interface LeadHistoryFeedProps {
  leads: EnrichedLeadData[];
  onRefresh: () => void;
}

export const LeadHistoryFeed: React.FC<LeadHistoryFeedProps> = ({ leads, onRefresh }) => {
  const [expandedId, setExpandedId] = useState<string | null>(leads[0]?.id || null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Dispatch Audit Log & History
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time feed of all payloads received via <code className="text-indigo-300">POST /api/discord/new-lead</code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono">
            Total Ingested: <strong className="text-white">{leads.length}</strong>
          </span>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Logs
          </button>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-500 space-y-3">
          <p className="font-semibold">No lead dispatches recorded yet.</p>
          <p className="text-xs text-slate-600">Use the Lead Dispatcher tab or execute a POST request to populate this feed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl transition-all"
              >
                {/* Header Row */}
                <div
                  onClick={() => toggleExpand(item.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      item.status === 'sent'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : item.status === 'simulated'
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {item.status === 'sent' && <CheckCircle2 className="w-5 h-5" />}
                      {item.status === 'simulated' && <Eye className="w-5 h-5" />}
                      {item.status === 'failed' && <AlertTriangle className="w-5 h-5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white truncate">
                          {item.name || 'Anonymous Contact'}
                        </span>
                        {item.company && (
                          <span className="text-xs text-slate-400 truncate">
                            @ {item.company}
                          </span>
                        )}
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold border border-slate-700">
                          {item.projectType || 'General Inquiry'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span>{item.email}</span>
                        {item.budget && <span className="text-emerald-400 font-medium">💰 {item.budget}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Status Tag & Timestamp */}
                  <div className="flex items-center gap-4 justify-between sm:justify-end shrink-0">
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className={`text-[11px] font-mono font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                          item.status === 'sent'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : item.status === 'simulated'
                            ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        }`}>
                          {item.status === 'sent' ? 'Sent to Discord' : item.status === 'simulated' ? 'Simulated (Standby)' : 'Failed'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono mt-1 justify-end">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                    </div>

                    <button className="text-slate-400 hover:text-white p-1">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Inspection Section */}
                {isExpanded && (
                  <div className="border-t border-slate-800 p-5 bg-slate-950/60 space-y-6">
                    {/* Delivery Metadata */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-400 block font-semibold mb-0.5">Discord Delivery State</span>
                        <span className="text-white font-mono">{item.status.toUpperCase()}</span>
                        {item.errorDetails && (
                          <p className="text-rose-400 text-[11px] mt-1">{item.errorDetails}</p>
                        )}
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold mb-0.5">Target Channel</span>
                        {item.discordResult ? (
                          <span className="text-emerald-400 font-mono flex items-center gap-1">
                            <Hash className="w-3.5 h-3.5" />
                            {item.discordResult.channelName} ({item.discordResult.guildName})
                          </span>
                        ) : (
                          <span className="text-slate-500 font-mono">#new-leads (Simulated)</span>
                        )}
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold mb-0.5">AI Lead Score</span>
                        {item.aiAnalysis ? (
                          <span className="text-amber-400 font-semibold flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            {item.aiAnalysis.score}/100 — {item.aiAnalysis.priority}
                          </span>
                        ) : (
                          <span className="text-slate-500">N/A</span>
                        )}
                      </div>
                    </div>

                    {/* Embed Replica */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Formatted Discord Embed Replica
                      </h4>
                      <EmbedPreview lead={item} aiAnalysis={item.aiAnalysis} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
