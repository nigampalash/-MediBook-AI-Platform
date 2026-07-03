import * as dotenv from 'dotenv';
// Load environment variables before any other imports
dotenv.config();

import app from './app';
import { connectDatabase } from './config/db';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Try connecting to database
  await connectDatabase();

  const server = app.listen(PORT, () => {
    console.log(`🚀 MediBook AI Backend running on port ${PORT}`);
    console.log(`👉 API Docs/Base endpoint: http://localhost:${PORT}/health`);
  });

  // Handle graceful shutdowns
  const shutdown = () => {
    console.log('🔌 Shutting down server gracefully...');
    server.close(() => {
      console.log('✅ Server stopped.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer().catch(err => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
