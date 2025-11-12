import { Command } from '@sapphire/framework';
import { queryOllama } from '../utils/ollama';

export class AskCommand extends Command {
  public constructor(context: Command.Context, options: Command.Options) {
    super(context, {
      ...options,
      description: 'Ask Cranberry AI a question',
    });
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    const prompt = interaction.options.getString('prompt', true);

    await interaction.deferReply();

    try {
      const response = await queryOllama(prompt);

      if (response.length > 2000) {
        // Discord message limit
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
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('ask')
        .setDescription('Ask Cranberry AI a question')
        .addStringOption((option) =>
          option
            .setName('prompt')
            .setDescription('Your question or prompt')
            .setRequired(true)
        )
    );
  }
}

export default AskCommand;
