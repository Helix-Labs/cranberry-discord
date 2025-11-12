import { Command } from '@sapphire/framework';
import { ApplicationCommandType, ContextMenuCommandInteraction } from 'discord.js';
import { queryOllama } from '../utils/ollama';

export class ContextCommand extends Command {
  public constructor(context: Command.Context, options: Command.Options) {
    super(context, {
      ...options,
      description: 'Get AI explanation of a message',
    });
  }

  public override async contextMenuRun(interaction: ContextMenuCommandInteraction) {
    if (interaction.commandType !== ApplicationCommandType.Message) return;

    const message = (interaction as any).targetMessage;
    const prompt = `Please explain what this message means and provide more context: "${message.content}"`;

    await interaction.deferReply();

    try {
      const response = await queryOllama(prompt);

      if (response.length > 2000) {
        await interaction.editReply(response.substring(0, 1997) + '...');
      } else {
        await interaction.editReply(response);
      }
    } catch (error) {
      await interaction.editReply('Sorry, I encountered an error while processing your request.');
      console.error(error);
    }
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerContextMenuCommand((builder) =>
      builder
        .setName('Explain Message')
        .setType(ApplicationCommandType.Message)
    );
  }
}

export default ContextCommand;
