import { Listener } from '@sapphire/framework';
import { Events } from 'discord.js';

export class ReadyListener extends Listener<typeof Events.ClientReady> {
  public async run() {
    this.container.logger.info(`Logged in as ${this.container.client.user?.tag}!`);
    this.container.logger.info(`Loaded ${this.container.stores.get('commands').size} commands`);
    this.container.logger.info(`Loaded ${this.container.stores.get('listeners').size} listeners`);

    // Check registered application commands
    try {
      const commands = await this.container.client.application?.commands.fetch();
      this.container.logger.info(`Registered ${commands?.size || 0} application commands globally`);
      commands?.forEach(cmd => {
        this.container.logger.info(`  - ${cmd.name}: ${cmd.description}`);
      });
    } catch (error) {
      this.container.logger.error('Failed to fetch application commands:', error);
    }
  }
}

export default ReadyListener;
