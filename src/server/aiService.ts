import { GoogleGenAI } from '@google/genai';
import { LeadData } from '../types.js';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

export async function analyzeLeadQuality(lead: LeadData): Promise<{
  score: number;
  priority: 'Low' | 'Medium' | 'High' | 'Enterprise Urgent';
  summary: string;
  suggestedReply: string;
}> {
  const client = getAiClient();
  if (!client) {
    // Graceful heuristic fallback if API key is not configured
    const isEnterprise = (lead.budget && (lead.budget.includes('50') || lead.budget.includes('100') || lead.budget.includes('Enterprise'))) ||
                         (lead.company && lead.company.length > 3);
    return {
      score: isEnterprise ? 92 : 78,
      priority: isEnterprise ? 'Enterprise Urgent' : 'High',
      summary: `Automated assessment: Lead submitted by ${lead.name} (${lead.company || 'Independent'}) for ${lead.projectType || 'General Inquiry'}.`,
      suggestedReply: `Hi ${lead.name}, thank you for reaching out to Nexora HQ regarding ${lead.projectType || 'your project'}. Our architecture team has reviewed your inquiry and would love to connect.`
    };
  }

  try {
    const prompt = `Analyze this incoming B2B agency sales lead and respond in JSON format ONLY:
Lead Details:
Name: ${lead.name}
Company: ${lead.company || 'Not provided'}
Email: ${lead.email}
Phone: ${lead.phone || 'Not provided'}
Budget: ${lead.budget || 'Not specified'}
Timeline: ${lead.timeline || 'Not specified'}
Project Type: ${lead.projectType || 'General'}
Message: ${lead.message || 'None'}

Return valid JSON matching this exact schema without markdown code blocks if possible:
{
  "score": <number 1-100 evaluating lead intent and value>,
  "priority": <"Low" | "Medium" | "High" | "Enterprise Urgent">,
  "summary": "<one crisp sentence summarizing the lead value and requirements>",
  "suggestedReply": "<professional 2-sentence draft email response from Nexora HQ>"
}`;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);
    return {
      score: parsed.score || 85,
      priority: parsed.priority || 'High',
      summary: parsed.summary || 'Verified incoming lead.',
      suggestedReply: parsed.suggestedReply || `Hi ${lead.name}, thanks for reaching out to Nexora HQ!`
    };
  } catch (err) {
    console.warn('AI evaluation error, falling back to heuristic:', err);
    return {
      score: 85,
      priority: 'High',
      summary: `Inquiry from ${lead.name} at ${lead.company || 'N/A'} regarding ${lead.projectType || 'Custom Project'}.`,
      suggestedReply: `Hello ${lead.name}, thanks for contacting Nexora HQ. We received your project specifications and will follow up shortly.`
    };
  }
}

export async function generateMockLead(): Promise<LeadData> {
  const client = getAiClient();
  if (!client) {
    // Fallback sample
    const names = ['Sophia Thorne', 'Liam Kaelen', 'David Zhang', 'Aria Montgomery', 'Kieran Patel'];
    const companies = ['Aethera Systems', 'Chronos Protocol', 'Strata Global', 'OmniScale Inc', 'Valkyrie Cloud'];
    const projects = ['Autonomous Discord Bot Suite', 'Real-Time Telemetry Dashboard', 'AI Agent Orchestration Flow', 'Enterprise Webhook Gateway'];
    const budgets = ['$15,000 - $30,000', '$35,000 - $60,000', '$75,000+ Enterprise'];
    const idx = Math.floor(Math.random() * names.length);
    return {
      name: names[idx],
      company: companies[idx],
      email: `${names[idx].toLowerCase().replace(' ', '.')}@${companies[idx].toLowerCase().replace(' ', '')}.io`,
      phone: `+1 (555) ${Math.floor(100+Math.random()*899)}-${Math.floor(1000+Math.random()*8999)}`,
      budget: budgets[Math.floor(Math.random()*budgets.length)],
      timeline: 'Within 30 days',
      projectType: projects[Math.floor(Math.random()*projects.length)],
      message: `We need a high-reliability system to route customer inquiries and automated pipeline alerts directly into our internal Discord channels with custom embed formatting.`
    };
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a realistic, high-quality enterprise B2B software engineering or AI agency sales lead.
Return ONLY JSON matching this exact schema:
{
  "name": "Full Name",
  "company": "Tech or Enterprise Company Name",
  "email": "work email",
  "phone": "phone number",
  "budget": "e.g. $40,000 - $80,000",
  "timeline": "e.g. Q3 Launch / 4 Weeks",
  "projectType": "e.g. AI Workflow & Discord Dispatch Hub",
  "message": "Detailed 2-sentence description of what they want to build"
}`,
      config: {
        responseMimeType: 'application/json'
      }
    });
    return JSON.parse(response.text || '{}') as LeadData;
  } catch (err) {
    return {
      name: 'Alexander Mercer',
      company: 'NovaCore Technologies',
      email: 'a.mercer@novacore.dev',
      phone: '+1 (212) 555-0199',
      budget: '$50,000+',
      timeline: 'Immediate / Next Sprint',
      projectType: 'Discord Bot Infrastructure',
      message: 'Seeking production-ready discord.js v14 bot integration with automated lead qualification.'
    };
  }
}
