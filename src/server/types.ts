export interface ServerProvider {
  start(): Promise<void>;
  stop(): Promise<void>;
}
