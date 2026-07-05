import React from 'react';
import { LeadData } from '../types';
import { Shield, Clock, Hash, Sparkles, AlertCircle } from 'lucide-react';

interface EmbedPreviewProps {
  lead: LeadData;
  aiAnalysis?: {
    score: number;
    priority: string;
    summary: string;
  };
}

export const EmbedPreview: React.FC<EmbedPreviewProps> = ({ lead, aiAnalysis }) => {
  const priority = aiAnalysis?.priority || 'High';
  const score = aiAnalysis?.score || 88;
  const summary = aiAnalysis?.summary || `Verified lead submitted for ${lead.projectType || 'General Inquiry'}.`;

  const borderColor = 
    priority === 'Enterprise Urgent' ? 'border-l-rose-500' :
    priority === 'High' ? 'border-l-indigo-500' : 'border-l-emerald-500';

  const badgeColor =
    priority === 'Enterprise Urgent' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
    priority === 'High' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 shadow-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
          <Hash className="w-4 h-4 text-slate-500" />
          <span className="font-semibold text-slate-300">new-leads</span>
          <span className="text-slate-600">|</span>
          <span>Nexora HQ Automation Bot</span>
        </div>
        <span className="text-[11px] font-mono bg-slate-900 text-slate-400 px-2.5 py-1 rounded-md border border-slate-800">
          BOT APP
        </span>
      </div>

      {/* Discord Message Container */}
      <div className="flex gap-3.5">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md shadow-indigo-600/30">
          NX
        </div>

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-white hover:underline cursor-pointer">
              Nexora Bot HQ
            </span>
            <span className="bg-indigo-600 text-[10px] text-white font-bold px-1.5 py-0.2 rounded font-sans">
              APP
            </span>
            <span className="text-xs text-slate-500">Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>

          {/* The Rich Embed Card */}
          <div className={`bg-[#2b2d31] rounded-lg border-l-4 ${borderColor} p-4 text-slate-200 shadow-md max-w-xl space-y-3 font-sans`}>
            {/* Title */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-white text-sm sm:text-base leading-snug">
                🚀 New Lead Received: {lead.projectType || 'General Inquiry'}
              </h3>
            </div>

            {/* AI Summary Tag */}
            <div className="bg-[#1e1f22] rounded-md p-2.5 border border-slate-700/60 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  AI Quality Assessment
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono border font-semibold ${badgeColor}`}>
                  Score: {score}/100 ({priority})
                </span>
              </div>
              <p className="text-slate-400 italic text-[11px] leading-relaxed">
                "{summary}"
              </p>
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  👤 Contact Name
                </div>
                <div className="font-medium text-slate-100 truncate">
                  {lead.name || 'Anonymous'}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  🏢 Company
                </div>
                <div className="font-medium text-slate-100 truncate">
                  {lead.company || 'N/A'}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  📧 Email
                </div>
                <div className="font-mono text-indigo-300 truncate">
                  {lead.email || 'N/A'}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  📱 Phone
                </div>
                <div className="font-mono text-slate-200">
                  {lead.phone || 'N/A'}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  💰 Budget
                </div>
                <div className="font-semibold text-emerald-400">
                  {lead.budget || 'Not specified'}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  ⏱️ Timeline
                </div>
                <div className="font-medium text-slate-200">
                  {lead.timeline || 'Flexible'}
                </div>
              </div>
            </div>

            {/* Full Width Message */}
            <div className="pt-2 border-t border-slate-700/60 text-xs space-y-1">
              <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                📝 Message
              </div>
              <div className="text-slate-300 whitespace-pre-wrap leading-relaxed bg-[#1e1f22] p-2.5 rounded border border-slate-700/40">
                {lead.message || 'No additional message provided.'}
              </div>
            </div>

            {/* REQUIRED Footer & Timestamp */}
            <div className="flex items-center justify-between pt-2 text-[10px] text-slate-400 border-t border-slate-700/40">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Shield className="w-3 h-3 text-indigo-400" />
                Nexora HQ
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3" />
                {new Date().toISOString().split('T')[0]} • {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
