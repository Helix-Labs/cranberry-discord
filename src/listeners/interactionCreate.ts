import { Listener } from '@sapphire/framework';
import { Events, ButtonInteraction, EmbedBuilder } from 'discord.js';

export class InteractionCreateListener extends Listener<typeof Events.InteractionCreate> {
  public run(interaction: ButtonInteraction) {
    if (!interaction.isButton()) return;

    switch (interaction.customId) {
      case 'ask_button':
        this.handleAskButton(interaction);
        break;
      case 'help_button':
        this.handleHelpButton(interaction);
        break;
    }
  }

  private async handleAskButton(interaction: ButtonInteraction) {
    const embed = new EmbedBuilder()
      .setTitle('💬 Ask Me Anything!')
      .setDescription('Use the `/ask` slash command to ask me questions. Just type `/ask` and enter your question!')
      .setColor(0x0099ff)
      .addFields(
        { name: 'Example', value: '`/ask What is the meaning of life?`', inline: false }
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  private async handleHelpButton(interaction: ButtonInteraction) {
    const embed = new EmbedBuilder()
      .setTitle('🆘 Help & Commands')
      .setDescription('Here\'s how to use Cranberry:')
      .setColor(0xff9900)
      .addFields(
        { name: 'Slash Commands', value: '`/ask <question>` - Ask AI questions\nRight-click message → "Explain Message" - Get explanations', inline: false },
        { name: 'Prefix Commands', value: '`-ping` - Test bot latency', inline: false },
        { name: 'Mentions', value: 'Mention me (@Cranberry) to see this menu', inline: false }
      )
      .setFooter({ text: 'Powered by HelixLabs' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
}

export default InteractionCreateListener;