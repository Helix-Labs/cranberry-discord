import { Command } from '@sapphire/framework';
import { queryOllama } from '../../utils/ollama';

export class AskCommand extends Command {
  public constructor(context: Command.Context, options: Command.Options) {
    super(context, {
      ...options,
      description: 'Ask Cranberry AI a question',
    });
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    const prompt = interaction.options.getString('prompt', true);
    const user = interaction.user.tag;

    console.log(`[Ask Command] User ${user} asked: "${prompt}"`);

    await interaction.deferReply();

    try {
      const response = await queryOllama(prompt);
      console.log(`[Ask Command] Responded to ${user} with ${response.length} characters`);

      if (response.length > 2000) {
        // Discord message limit
        await interaction.editReply(response.substring(0, 1997) + '...');
      } else {
        await interaction.editReply(response);
      }
    } catch (error) {
      console.error(`[Ask Command] Error for user ${user}:`, error);
      await interaction.editReply('Sorry, I encountered an error while processing your request.');
    }
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand(
      (builder) =>
        builder
          .setName('ask')
          .setDescription('Ask me a question')
          .setIntegrationTypes(0,1)
          .setContexts(0,1,2)
          .addStringOption((option) =>
            option
              .setName('prompt')
              .setDescription('Your question or prompt')
              .setRequired(true)
          ),
      {
        idHints: [],
        registerCommandIfMissing: true,
      }
    );
  }
}

export default AskCommand;
