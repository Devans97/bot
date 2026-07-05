import React, { useState } from 'react';
import { Terminal, Copy, Check, Code2, Webhook, Shield, Sparkles } from 'lucide-react';

export const ApiDocsView: React.FC = () => {
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<'curl' | 'js' | 'python'>('curl');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(id);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const payloadExample = JSON.stringify({
    name: "Alex Rivera",
    company: "Apex Dynamics",
    email: "arivera@apexdynamics.io",
    phone: "+1 (415) 555-0199",
    budget: "$45,000 - $80,000",
    timeline: "Within 30 days",
    projectType: "Discord AI Dispatcher Integration",
    message: "Seeking custom discord.js v14 webhook infrastructure with automated lead scoring."
  }, null, 2);

  const snippets = {
    curl: `curl -X POST "${window.location.origin}/api/discord/new-lead" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify({
    name: "Alex Rivera",
    company: "Apex Dynamics",
    email: "arivera@apexdynamics.io",
    phone: "+1 (415) 555-0199",
    budget: "$45,000 - $80,000",
    timeline: "Within 30 days",
    projectType: "Discord AI Dispatcher Integration",
    message: "Seeking custom discord.js v14 webhook infrastructure with automated lead scoring."
  })}'`,

    js: `async function dispatchLead() {
  const response = await fetch("${window.location.origin}/api/discord/new-lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Alex Rivera",
      company: "Apex Dynamics",
      email: "arivera@apexdynamics.io",
      phone: "+1 (415) 555-0199",
      budget: "$45,000 - $80,000",
      timeline: "Within 30 days",
      projectType: "Discord AI Dispatcher Integration",
      message: "Seeking custom discord.js v14 webhook infrastructure with automated lead scoring."
    })
  });

  const result = await response.json();
  console.log("Discord Dispatch Status:", result);
}`,

    python: `import requests

url = "${window.location.origin}/api/discord/new-lead"
payload = {
    "name": "Alex Rivera",
    "company": "Apex Dynamics",
    "email": "arivera@apexdynamics.io",
    "phone": "+1 (415) 555-0199",
    "budget": "$45,000 - $80,000",
    "timeline": "Within 30 days",
    "projectType": "Discord AI Dispatcher Integration",
    "message": "Seeking custom discord.js v14 webhook infrastructure with automated lead scoring."
}

response = requests.post(url, json=payload)
print("HTTP 200 Response:", response.json())`
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-400" />
          API & Webhook Documentation
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Integrate <code className="text-indigo-300">POST /api/discord/new-lead</code> with Zapier, Webflow, Stripe, Typeform, or custom backend services.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Column: Endpoint Spec */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded bg-indigo-600 text-white font-mono text-xs font-bold">
                POST
              </span>
              <code className="text-sm font-mono text-white break-all">
                /api/discord/new-lead
              </code>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Accepts JSON contact lead payloads, formats a rich embed card, appends timestamp and <b>"Nexora HQ"</b> footer, and dispatches it directly into the target <code className="text-emerald-400">#new-leads</code> Discord text channel.
            </p>

            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                JSON Body Schema
              </h4>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-[11px] text-indigo-200 overflow-x-auto">
                <pre>{payloadExample}</pre>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                Guaranteed HTTP 200
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Auto AI Lead Score
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Code Snippets */}
        <div className="md:col-span-7 bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Client Integration Snippets
              </span>
            </div>

            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              {(['curl', 'js', 'python'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLang(lang)}
                  className={`px-2.5 py-1 rounded-md font-mono transition-all ${
                    activeLang === lang
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lang === 'js' ? 'Fetch (JS)' : lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => copyToClipboard(snippets[activeLang], activeLang)}
              className="absolute top-3 right-3 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all text-xs flex items-center gap-1.5 border border-slate-700"
            >
              {copiedTab === activeLang ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Snippet
                </>
              )}
            </button>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto max-h-[360px]">
              <pre className="leading-relaxed">{snippets[activeLang]}</pre>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 space-y-1">
            <div className="font-semibold text-indigo-300">
              💡 Production Architecture Note
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Even if your Discord bot token is temporarily offline during testing, calling this endpoint returns <code className="text-white font-mono">HTTP 200 OK</code> and records the lead in the Dispatch Feed with simulated embed rendering.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
