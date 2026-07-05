import fs from 'fs';
import path from 'path';
import { EnrichedLeadData, LeadData } from '../types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class LeadsRepository {
  private leads: EnrichedLeadData[] = [];

  constructor() {
    this.load();
    // If empty, seed with 2 realistic sample leads so the dashboard looks great immediately
    if (this.leads.length === 0) {
      this.seedInitialSamples();
    }
  }

  private load(): void {
    try {
      if (fs.existsSync(LEADS_FILE)) {
        const raw = fs.readFileSync(LEADS_FILE, 'utf-8');
        this.leads = JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error loading leads from file:', err);
      this.leads = [];
    }
  }

  private save(): void {
    try {
      fs.writeFileSync(LEADS_FILE, JSON.stringify(this.leads, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving leads to file:', err);
    }
  }

  private seedInitialSamples(): void {
    this.leads = [
      {
        id: 'lead-sample-1',
        name: 'Elena Rostova',
        company: 'Vortex Quantum AI',
        email: 'elena.r@vortexquantum.io',
        phone: '+1 (415) 890-3412',
        budget: '$50,000 - $100,000',
        timeline: 'Q3 Immediate Launch',
        projectType: 'AI Neural Dispatch Engine',
        message: 'Looking to integrate real-time LLM telemetry and autonomous lead enrichment workflows with our core enterprise architecture.',
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        status: 'simulated',
        aiAnalysis: {
          score: 96,
          priority: 'Enterprise Urgent',
          summary: 'High-value enterprise lead from well-funded AI infrastructure company requesting core telemetry integration.',
          suggestedReply: 'Hi Elena, our engineering leads at Nexora HQ reviewed your timeline for the AI Neural Dispatch Engine. We have dedicated capacity for Q3 launch.'
        }
      },
      {
        id: 'lead-sample-2',
        name: 'Marcus Vance',
        company: 'Solstice FinTech',
        email: 'mvance@solsticefin.com',
        phone: '+44 20 7946 0921',
        budget: '$25,000 - $40,000',
        timeline: 'Within 6 weeks',
        projectType: 'Discord Community Bot & Auth Portal',
        message: 'We need a verified Discord bot that syncs user membership tiers with Stripe and logs real-time security alerts into our #security-audit channel.',
        createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
        status: 'simulated',
        aiAnalysis: {
          score: 84,
          priority: 'High',
          summary: 'FinTech customer requiring custom Discord bot with role synchronization and payment gating.',
          suggestedReply: 'Hello Marcus, we specialize in high-concurrency Discord bots with Stripe webhooks. Let us schedule a 20-min architectural scoping call.'
        }
      }
    ];
    this.save();
  }

  public getAll(): EnrichedLeadData[] {
    return this.leads;
  }

  public add(lead: EnrichedLeadData): void {
    this.leads.unshift(lead); // Put newest first
    if (this.leads.length > 200) {
      this.leads = this.leads.slice(0, 200);
    }
    this.save();
  }

  public getById(id: string): EnrichedLeadData | undefined {
    return this.leads.find(l => l.id === id);
  }
}

export const leadsRepo = new LeadsRepository();
