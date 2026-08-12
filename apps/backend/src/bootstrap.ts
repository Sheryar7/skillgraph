import * as WebSocket from 'ws';

if (!globalThis.WebSocket) {
  (globalThis as any).WebSocket = WebSocket;
}