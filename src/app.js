const express = require('express');
const eventRoutes = require('./routes/eventRoutes');

const app = express();

// Middleware to parse JSON request bodies
app.use(express.json());

// Middleware to handle invalid JSON parser errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON'
    });
  }
  next(err);
});

// Route registration
app.use('/api/v1/events', eventRoutes);

// Catch-all route for unmatched paths
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global internal server error handler (handles database and processing failures)
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]:', err.message);
  return res.status(500).json({
    error: 'Internal server error'
  });
});

module.exports = app;
