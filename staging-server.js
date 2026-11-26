// Simple static file server for staging environment
// Serves the staging dist folder on port 5001
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.STAGING_PORT || 5001;

// Serve static files from staging dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// Handle client-side routing - return index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Staging server running on http://0.0.0.0:${PORT}`);
  console.log(`📁 Serving files from: ${path.join(__dirname, 'dist')}`);
  console.log(`🔗 API calls will go to production backend on port 5000`);
});
