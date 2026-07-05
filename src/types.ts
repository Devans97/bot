export interface LeadData {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  budget?: string;
  timeline?: string;
  projectType?: string;
  message?: string;
}

export interface EnrichedLeadData extends LeadData {
  id: string;
  createdAt: string;
  status: 'sent' | 'failed' | 'simulated';
  errorDetails?: string;
  discordResult?: {
    messageId?: string;
    channelId?: string;
    channelName?: string;
    guildName?: string;
  };
  aiAnalysis?: {
    score: number;
    priority: 'Low' | 'Medium' | 'High' | 'Enterprise Urgent';
    summary: string;
    suggestedReply: string;
  };
}

export interface BotStatus {
  online: boolean;
  state: 'offline' | 'connecting' | 'online' | 'error';
  botUsername?: string;
  botId?: string;
  uptime?: number;
  lastError?: string;
  configuredToken: boolean;
  configuredChannelId?: string;
  guilds: Array<{
    id: string;
    name: string;
    memberCount: number;
    leadsChannelFound?: {
      id: string;
      name: string;
    };
  }>;
}
