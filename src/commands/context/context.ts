import { Command } from '@sapphire/framework';
import { ApplicationCommandType, ContextMenuCommandInteraction } from 'discord.js';
import { queryOllama } from '../../utils/ollama';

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
    const user = interaction.user.tag;
    const prompt = `Please explain what this message means and provide more context: "${message.content}"`;

    console.log(`[Context Command] User ${user} requested explanation for message: "${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}"`);

    await interaction.deferReply();

    try {
      const response = await queryOllama(prompt);
      console.log(`[Context Command] Provided explanation to ${user} with ${response.length} characters`);

      if (response.length > 2000) {
        await interaction.editReply(response.substring(0, 1997) + '...');
      } else {
        await interaction.editReply(response);
      }
    } catch (error) {
      console.error(`[Context Command] Error for user ${user}:`, error);
      await interaction.editReply('Sorry, I encountered an error while processing your request.');
    }
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerContextMenuCommand(
      (builder) =>
        builder
          .setName('Explain Message')
          .setIntegrationTypes(0,1)
          .setContexts(0,1,2)
          .setType(ApplicationCommandType.Message),
      {
        idHints: [],
        registerCommandIfMissing: true,
      }
    );
  }
}

export default ContextCommand;
