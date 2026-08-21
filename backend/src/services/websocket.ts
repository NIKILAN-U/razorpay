import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { eventBus, PaymentEvents } from './eventBus';

let wss: WebSocketServer | null = null;

export function initWebSocketServer(server: Server) {
  wss = new WebSocketServer({ server, path: '/ws/alerts' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('[WebSocket] Client connected to real-time AI alert stream.');
    
    ws.send(JSON.stringify({
      type: 'CONNECTED',
      message: 'Connected to Nikilan Payment AI Intelligence WebSocket Alert Stream'
    }));

    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected.');
    });
  });

  // Listen to system events and broadcast to connected clients
  Object.values(PaymentEvents).forEach((eventName) => {
    eventBus.on(eventName, (data) => {
      broadcastAlert({
        event: eventName,
        payload: data,
        timestamp: new Date().toISOString()
      });
    });
  });
}

export function broadcastAlert(data: any) {
  if (!wss) return;
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
