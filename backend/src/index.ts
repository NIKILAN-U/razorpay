import express from 'express';
import cors from 'cors';
import http from 'http';
import dotenv from 'dotenv';
import { initDatabase, getRow } from './config/db';
import { initWebSocketServer } from './services/websocket';
import { apiRouter } from './controllers/apiControllers';
import { generateSyntheticData } from './seed/seedGenerator';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());

// API Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'Nikilan Payment AI Intelligence Platform - Core Backend',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/v1', apiRouter);

const server = http.createServer(app);

// Initialize WebSockets
initWebSocketServer(server);

// Boot server & seed DB
async function startServer() {
  await initDatabase();

  // Auto-seed if database has 0 transactions
  const txCheck = await getRow<{ count: number }>('SELECT COUNT(*) as count FROM transactions');
  if (!txCheck || txCheck.count === 0) {
    console.log('[Server] Database empty. Running initial synthetic dataset generation...');
    await generateSyntheticData(300);
  }

  server.listen(PORT, () => {
    console.log(`=================================================================`);
    console.log(`🚀 Nikilan Payment AI Intelligence Backend running on port ${PORT}`);
    console.log(`📡 REST API: http://localhost:${PORT}/api/v1`);
    console.log(`⚡ WebSocket Stream: ws://localhost:${PORT}/ws/alerts`);
    console.log(`=================================================================`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start backend server:', err);
});
