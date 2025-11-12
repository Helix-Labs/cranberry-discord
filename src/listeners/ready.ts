import { Listener } from '@sapphire/framework';
import { Events } from 'discord.js';

export class ReadyListener extends Listener<typeof Events.ClientReady> {
  public run() {
    this.container.logger.info(`Logged in as ${this.container.client.user?.tag}!`);
  }
}

export default ReadyListener;
