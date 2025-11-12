import { SapphireClient, LogLevel, ApplicationCommandRegistries, RegisterBehavior } from '@sapphire/framework';
import { GatewayIntentBits } from 'discord.js';
import { CONFIG } from './config';

// Set the default behavior for all commands to always register
ApplicationCommandRegistries.setDefaultBehaviorWhenNotIdentical(RegisterBehavior.BulkOverwrite);

const client = new SapphireClient({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  loadMessageCommandListeners: true,
  logger: {
    level: LogLevel.Debug,
  },
});

console.log('Sapphire client created, attempting to login...');

client.login(CONFIG.DISCORD_TOKEN).catch((error) => {
  console.error('Failed to login:', error);
  process.exit(1);
});

// Add ready event listener
client.once('ready', async () => {
  console.log(`Ready event triggered.`);
  console.log(`Logged in as ${client.user?.tag}!`);
  console.log(`Loaded ${client.stores.get('commands').size} Sapphire commands:`);
  
  // List all loaded Sapphire commands
  client.stores.get('commands').forEach(cmd => {
    console.log(`  - ${cmd.name}: ${cmd.description}`);
  });
  
  console.log(`Loaded ${client.stores.get('listeners').size} listeners`);

  // Wait a moment for commands to register
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Check registered application commands
  try {
    const commands = await client.application?.commands.fetch();
    console.log(`\nRegistered ${commands?.size || 0} Discord application commands:`);
    commands?.forEach(cmd => {
      console.log(`  - ${cmd.name}: ${cmd.description || '(context menu)'}`);
      console.log(`    Integration Types: ${cmd.integrationTypes?.join(', ') || 'Not set'}`);
      console.log(`    Contexts: ${cmd.contexts?.join(', ') || 'Not set'}`);
    });
  } catch (error) {
    console.error('Failed to fetch application commands:', error);
  }
});

// Handle process exit
process.on('exit', (code) => {
  console.log(`Process exiting with code: ${code}`);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully...');
  client.destroy();
  process.exit(0);
});
