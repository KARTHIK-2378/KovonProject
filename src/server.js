require('dotenv').config();
const app = require('./app');
const { startWorker } = require('./services/queueWorker');

// Determine port from environment or fallback to 3000
const PORT = process.env.PORT || 3000;

// Initialize and start background worker
startWorker();

// Start the HTTP server
app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT}`);
  console.log(`[Server] Press Ctrl+C to stop`);
});
