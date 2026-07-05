import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { botService } from './src/server/bot.js';
import { leadsRepo } from './src/server/leadsRepository.js';
import { generateMockLead } from './src/server/aiService.js';
import { LeadData } from './src/types.js';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route: POST /api/discord/new-lead
  // Required by specifications
  app.post('/api/discord/new-lead', async (req, res) => {
    try {
      const {
        name = '',
        company = '',
        email = '',
        phone = '',
        budget = '',
        timeline = '',
        projectType = '',
        message = ''
      } = req.body || {};

      const leadData: LeadData = {
        name: String(name || 'Valued Lead').trim(),
        company: String(company || '').trim(),
        email: String(email || 'no-email@nexorahq.io').trim(),
        phone: String(phone || '').trim(),
        budget: String(budget || '').trim(),
        timeline: String(timeline || '').trim(),
        projectType: String(projectType || 'General Inquiry').trim(),
        message: String(message || '').trim()
      };

      const dispatchResult = await botService.dispatchLead(leadData);

      // REQUIRED: Return HTTP 200
      res.status(200).json({
        success: dispatchResult.success,
        status: dispatchResult.status,
        leadId: dispatchResult.enrichedLead.id,
        message: dispatchResult.message,
        discordResult: dispatchResult.enrichedLead.discordResult,
        aiAnalysis: dispatchResult.enrichedLead.aiAnalysis,
        enrichedLead: dispatchResult.enrichedLead
      });
    } catch (err: any) {
      console.error('[Nexora API Error /api/discord/new-lead]:', err);
      // Even on internal exception, return HTTP 200 with error details or standard format if preferred, or 200 with failed status
      res.status(200).json({
        success: false,
        status: 'failed',
        error: err.message || 'Internal processing error'
      });
    }
  });

  // Additional Dashboard Endpoints for live AI Studio testing and management
  app.get('/api/bot/status', (req, res) => {
    try {
      const status = botService.getStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/bot/connect', async (req, res) => {
    try {
      const { token, channelId } = req.body || {};
      const result = await botService.connect(token, channelId);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.post('/api/bot/disconnect', async (req, res) => {
    try {
      await botService.disconnect();
      res.json({ success: true, message: 'Bot disconnected.' });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get('/api/leads', (req, res) => {
    try {
      const leads = leadsRepo.getAll();
      res.json({ leads });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/ai/generate-sample', async (req, res) => {
    try {
      const mockLead = await generateMockLead();
      res.json({ lead: mockLead });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Nexora Discord Bot Hub v14' });
  });

  // Vite middleware setup for SPA frontend
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Nexora Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
