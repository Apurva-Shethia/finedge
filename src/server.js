// ============================================================
// server.js - Entry Point
// Connects to MongoDB, then starts the Express server
// ============================================================

require('dotenv').config();

const mongoose = require('mongoose');
const fs = require('fs/promises');
const path = require('path');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finedge';

/**
 * Ensure data directory and seed JSON files exist
 * (Demonstrates fs/promises usage for file persistence)
 */
const initializeDataFiles = async () => {
  const dataDir = path.join(__dirname, 'data');

  const usersFile = path.join(dataDir, 'users.json');
  const transactionsFile = path.join(dataDir, 'transactions.json');

  try {
    await fs.access(usersFile);
  } catch {
    await fs.writeFile(usersFile, JSON.stringify([], null, 2), 'utf-8');
    console.log('[Data] Initialized users.json');
  }

  try {
    await fs.access(transactionsFile);
  } catch {
    await fs.writeFile(transactionsFile, JSON.stringify([], null, 2), 'utf-8');
    console.log('[Data] Initialized transactions.json');
  }
};

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`[DB] Connected to MongoDB: ${MONGODB_URI}`);
};

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Initialize data files (fs/promises)
    await initializeDataFiles();

    // Connect to database
    await connectDB();

    // Start listening
    app.listen(PORT, () => {
      console.log(`\n========================================`);
      console.log(`  FinEdge API running on port ${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Health check: http://localhost:${PORT}/health`);
      console.log(`========================================\n`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('[UnhandledRejection]', err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received. Closing gracefully...');
  await mongoose.connection.close();
  process.exit(0);
});

startServer();
