import { config } from 'dotenv';
import { REST, Routes } from 'discord.js';

config();

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);

(async () => {
  try {
    console.log('Clearing all global application commands...');

    // Get the application ID
    const currentUser = await rest.get(Routes.oauth2CurrentApplication()) as any;
    const applicationId = currentUser.id;

    console.log(`Application ID: ${applicationId}`);

    // Delete all global commands
    await rest.put(Routes.applicationCommands(applicationId), { body: [] });

    console.log('Successfully cleared all global commands!');
    console.log('Now restart your bot to register the new commands.');
  } catch (error) {
    console.error('Error clearing commands:', error);
  }
})();
