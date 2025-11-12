import { Listener } from '@sapphire/framework';
import { Events, Message, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { config } from 'dotenv';

config();

const PREFIX = process.env.BOT_PREFIX || '!';

export class MessageCreateListener extends Listener<typeof Events.MessageCreate> {
  public run(message: Message) {
    if (message.author.bot) return;

    // Handle prefix commands
    if (message.content.startsWith(PREFIX)) {
      this.handlePrefixCommand(message);
      return;
    }

    // Handle mentions
    if (message.mentions.users.has(this.container.client.user!.id)) {
      this.handleMention(message);
      return;
    }
  }

  private async handlePrefixCommand(message: Message) {
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift()?.toLowerCase();

    if (!command) return;

    // For now, just handle a simple ping command as example
    if (command === 'ping') {
      const sent = await message.reply('Pinging...');
      const timeDiff = sent.createdTimestamp - message.createdTimestamp;
      await sent.edit(`Pong! Latency: ${timeDiff}ms`);
    }
  }

  private async handleMention(message: Message) {
    const embed = new EmbedBuilder()
      .setTitle('🤖 Hello! I\'m Cranberry')
      .setDescription('Your AI-powered Discord assistant for HelixLabs. I can help you with questions, explanations, and more!')
      .setColor(0x00ff00)
      .addFields(
        { name: '💬 Ask Questions', value: 'Use `/ask` to ask me anything!', inline: true },
        { name: '📝 Explain Messages', value: 'Right-click any message and select "Explain Message"', inline: true },
        { name: '⚡ Quick Commands', value: 'Try `-ping` for a fun response', inline: true }
      )
      .setFooter({ text: 'Powered by Ollama AI' });

    const row = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setLabel('Ask a Question')
          .setStyle(ButtonStyle.Primary)
          .setCustomId('ask_button'),
        new ButtonBuilder()
          .setLabel('Help')
          .setStyle(ButtonStyle.Secondary)
          .setCustomId('help_button'),
        new ButtonBuilder()
          .setURL('https://github.com/HelixLabs/cranberry-discord')
          .setLabel('GitHub')
          .setStyle(ButtonStyle.Link)
      );

    await message.reply({
      content: `Hey ${message.author}! 👋`,
      embeds: [embed],
      components: [row]
    });
  }
}

export default MessageCreateListener;