import { Client, EmbedBuilder, Events, GatewayIntentBits, TextChannel } from 'discord.js';
import { BotStatus, EnrichedLeadData, LeadData } from '../types.js';
import { analyzeLeadQuality } from './aiService.js';
import { leadsRepo } from './leadsRepository.js';

class DiscordBotService {
  private client: Client | null = null;
  private state: 'offline' | 'connecting' | 'online' | 'error' = 'offline';
  private lastError: string | undefined = undefined;
  private runtimeToken: string | null = null;
  private runtimeChannelId: string | null = null;

  constructor() {
    // Attempt connection on startup if BOT_TOKEN is present in environment
    if (process.env.BOT_TOKEN && process.env.BOT_TOKEN.trim() !== '') {
      this.connect(process.env.BOT_TOKEN.trim());
    }
  }

  public async connect(token?: string, channelId?: string): Promise<{ success: boolean; message: string }> {
    const targetToken = token || this.runtimeToken || process.env.BOT_TOKEN;
    if (channelId) {
      this.runtimeChannelId = channelId;
    }

    if (!targetToken || targetToken.trim() === '') {
      this.state = 'offline';
      this.lastError = 'No BOT_TOKEN provided in environment variables or configuration.';
      return { success: false, message: this.lastError };
    }

    this.runtimeToken = targetToken.trim();
    this.state = 'connecting';
    this.lastError = undefined;

    try {
      // Destroy existing client if already connected
      if (this.client) {
        await this.client.destroy().catch(() => {});
      }

      this.client = new Client({
        intents: [
          GatewayIntentBits.Guilds,
          GatewayIntentBits.GuildMessages,
        ],
      });

      this.client.once(Events.ClientReady, (readyClient) => {
        this.state = 'online';
        this.lastError = undefined;
        // REQUIRED: Log "Nexora Bot Online" when ready
        console.log('Nexora Bot Online');
        console.log(`[Nexora Bot HQ] Authenticated as ${readyClient.user.tag} (${readyClient.user.id})`);
      });

      this.client.on(Events.Error, (err) => {
        console.error('[Nexora Bot HQ] Discord Client Error:', err);
        this.state = 'error';
        this.lastError = err.message;
      });

      await this.client.login(this.runtimeToken);
      return { success: true, message: 'Bot login initiated successfully.' };
    } catch (err: any) {
      this.state = 'error';
      this.lastError = err.message || 'Failed to authenticate with Discord API';
      console.error('[Nexora Bot HQ] Login failure:', err);
      return { success: false, message: this.lastError };
    }
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.destroy().catch(() => {});
      this.client = null;
    }
    this.state = 'offline';
    console.log('[Nexora Bot HQ] Bot disconnected.');
  }

  public getStatus(): BotStatus {
    const guilds: BotStatus['guilds'] = [];

    if (this.client && this.state === 'online') {
      this.client.guilds.cache.forEach((guild) => {
        // Find if #new-leads exists in this guild
        const foundChannel = guild.channels.cache.find(c => 
          c.isTextBased() && (
            c.name.toLowerCase() === 'new-leads' ||
            c.name.toLowerCase() === 'leads' ||
            c.id === (this.runtimeChannelId || process.env.DISCORD_LEADS_CHANNEL_ID)
          )
        );

        guilds.push({
          id: guild.id,
          name: guild.name,
          memberCount: guild.memberCount,
          leadsChannelFound: foundChannel ? {
            id: foundChannel.id,
            name: foundChannel.name,
          } : undefined,
        });
      });
    }

    return {
      online: this.state === 'online',
      state: this.state,
      botUsername: this.client?.user?.tag,
      botId: this.client?.user?.id,
      uptime: this.client?.uptime || 0,
      lastError: this.lastError,
      configuredToken: Boolean((this.runtimeToken || process.env.BOT_TOKEN)?.trim()),
      configuredChannelId: this.runtimeChannelId || process.env.DISCORD_LEADS_CHANNEL_ID,
      guilds,
    };
  }

  public async dispatchLead(lead: LeadData): Promise<{
    success: boolean;
    status: 'sent' | 'failed' | 'simulated';
    enrichedLead: EnrichedLeadData;
    message?: string;
  }> {
    const leadId = `lead-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const createdAt = new Date().toISOString();

    // Run AI evaluation in background or fast-path
    const aiAnalysis = await analyzeLeadQuality(lead);

    const enrichedLead: EnrichedLeadData = {
      ...lead,
      id: leadId,
      createdAt,
      status: 'simulated',
      aiAnalysis,
    };

    // If bot is not online, record as simulated / offline mode and return gracefully
    if (!this.client || this.state !== 'online') {
      enrichedLead.status = 'simulated';
      enrichedLead.errorDetails = 'Bot offline or token not configured. Stored in Nexora Dispatch Repository.';
      leadsRepo.add(enrichedLead);
      return {
        success: true,
        status: 'simulated',
        enrichedLead,
        message: 'Lead ingested and evaluated. (Bot offline: embed simulated in HQ dashboard)',
      };
    }

    try {
      // Find appropriate channel
      let targetChannel: TextChannel | null = null;
      const targetChannelId = (this.runtimeChannelId || process.env.DISCORD_LEADS_CHANNEL_ID)?.trim();

      if (targetChannelId) {
        const fetched = await this.client.channels.fetch(targetChannelId).catch(() => null);
        if (fetched && fetched.isTextBased()) {
          targetChannel = fetched as TextChannel;
        }
      }

      // If no specific ID configured or found, auto-locate channel named "#new-leads" across guilds
      if (!targetChannel) {
        for (const guild of this.client.guilds.cache.values()) {
          const ch = guild.channels.cache.find(c =>
            c.isTextBased() && (c.name.toLowerCase() === 'new-leads' || c.name.toLowerCase() === 'leads')
          );
          if (ch && ch.isTextBased()) {
            targetChannel = ch as TextChannel;
            break;
          }
        }
      }

      if (!targetChannel) {
        enrichedLead.status = 'failed';
        enrichedLead.errorDetails = 'Could not locate a text channel named #new-leads or matching DISCORD_LEADS_CHANNEL_ID.';
        leadsRepo.add(enrichedLead);
        return {
          success: false,
          status: 'failed',
          enrichedLead,
          message: 'Target channel #new-leads not found on connected servers.',
        };
      }

      // Create rich embed as required
      const embed = new EmbedBuilder()
        .setTitle(`🚀 New Lead Received: ${lead.projectType || 'General Inquiry'}`)
        .setColor(aiAnalysis.priority === 'Enterprise Urgent' ? 0xef4444 : aiAnalysis.priority === 'High' ? 0x6366f1 : 0x10b981)
        .setDescription(`**AI Score:** \`${aiAnalysis.score}/100\` (${aiAnalysis.priority} Priority)\n*${aiAnalysis.summary}*`)
        .addFields(
          { name: '👤 Contact Name', value: lead.name || 'Anonymous', inline: true },
          { name: '🏢 Company', value: lead.company || 'N/A', inline: true },
          { name: '📧 Email', value: lead.email || 'N/A', inline: true },
          { name: '📱 Phone', value: lead.phone || 'N/A', inline: true },
          { name: '💰 Budget', value: lead.budget || 'Not specified', inline: true },
          { name: '⏱️ Timeline', value: lead.timeline || 'Flexible', inline: true },
          { name: '📝 Message', value: lead.message || 'No additional message provided.' }
        )
        // REQUIRED: Include timestamp
        .setTimestamp()
        // REQUIRED: Include footer "Nexora HQ"
        .setFooter({ text: 'Nexora HQ' });

      const sentMsg = await targetChannel.send({ embeds: [embed] });

      enrichedLead.status = 'sent';
      enrichedLead.discordResult = {
        messageId: sentMsg.id,
        channelId: targetChannel.id,
        channelName: targetChannel.name,
        guildName: targetChannel.guild?.name || 'Unknown Guild',
      };

      leadsRepo.add(enrichedLead);
      return {
        success: true,
        status: 'sent',
        enrichedLead,
        message: `Successfully posted rich embed to #${targetChannel.name}`,
      };
    } catch (err: any) {
      console.error('[Nexora Bot HQ] Failed to dispatch embed:', err);
      enrichedLead.status = 'failed';
      enrichedLead.errorDetails = err.message || 'Discord API permission or rate limit error';
      leadsRepo.add(enrichedLead);
      return {
        success: false,
        status: 'failed',
        enrichedLead,
        message: `Discord delivery error: ${err.message}`,
      };
    }
  }
}

export const botService = new DiscordBotService();
