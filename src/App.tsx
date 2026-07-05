import React, { useState, useEffect, useCallback } from 'react';
import { BotStatus, EnrichedLeadData } from './types';
import { Header } from './components/Header';
import { LeadDispatcherForm } from './components/LeadDispatcherForm';
import { BotStatusPanel } from './components/BotStatusPanel';
import { LeadHistoryFeed } from './components/LeadHistoryFeed';
import { ApiDocsView } from './components/ApiDocsView';
import { Terminal, Send, CheckCircle2, Shield, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dispatch' | 'history' | 'settings' | 'api-docs'>('dispatch');
  const [botStatus, setBotStatus] = useState<BotStatus | null>(null);
  const [leads, setLeads] = useState<EnrichedLeadData[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  const fetchBotStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/bot/status');
      if (res.ok) {
        const data = await res.json();
        setBotStatus(data);
      }
    } catch (err) {
      console.error('Error polling bot status:', err);
    }
  }, []);

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch('/api/leads');
      if (res.ok) {
        const data = await res.json();
        if (data.leads) {
          setLeads(data.leads);
        }
      }
    } catch (err) {
      console.error('Error fetching lead logs:', err);
    }
  }, []);

  useEffect(() => {
    fetchBotStatus();
    fetchLeads();

    // Poll bot status and lead history every 8 seconds
    const interval = setInterval(() => {
      fetchBotStatus();
      fetchLeads();
    }, 8000);

    return () => clearInterval(interval);
  }, [fetchBotStatus, fetchLeads]);

  const handleDispatchSuccess = (newLead: EnrichedLeadData) => {
    setLeads(prev => [newLead, ...prev]);
    setNotification(`Successfully dispatched lead (${newLead.projectType || 'Inquiry'}) to #new-leads!`);
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white font-sans">
      {/* Top Header Navigation */}
      <Header
        status={botStatus}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onRefreshStatus={() => {
          fetchBotStatus();
          fetchLeads();
        }}
      />

      {/* Floating Notification Banner */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-2xl shadow-emerald-600/30 border border-emerald-400 flex items-center gap-3 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{notification}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subheader / Context Bar */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                POST /api/discord/new-lead
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                  HTTP 200 READY
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Rich Embed Dispatch Engine • Auto Timestamp • Footer: "Nexora HQ"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              AI Evaluator Active
            </span>
            <span className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              Clean Architecture
            </span>
          </div>
        </div>

        {/* Tab Content Panels */}
        {activeTab === 'dispatch' && (
          <LeadDispatcherForm onDispatchSuccess={handleDispatchSuccess} />
        )}

        {activeTab === 'history' && (
          <LeadHistoryFeed leads={leads} onRefresh={fetchLeads} />
        )}

        {activeTab === 'api-docs' && (
          <ApiDocsView />
        )}

        {activeTab === 'settings' && (
          <BotStatusPanel
            status={botStatus}
            onRefresh={() => {
              fetchBotStatus();
              fetchLeads();
            }}
          />
        )}
      </main>

      {/* Global Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">Nexora HQ</span>
            <span>•</span>
            <span>Production discord.js v14 Gateway & Webhook Router</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>POST /api/discord/new-lead</span>
            <span>•</span>
            <span>HTTP 200 OK</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
