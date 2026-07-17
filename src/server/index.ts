import { ServerProvider } from './types';

// Thin wrapper around a ServerProvider so the HTTP framework (Fastify today) stays swappable.
export class Server {
  constructor(private readonly provider: ServerProvider) {}

  async start(): Promise<void> {
    await this.provider.start();
  }

  async stop(): Promise<void> {
    await this.provider.stop();
  }
}
