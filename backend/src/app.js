const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const config = require('./config');
const sequelize = require('./database');
const errorHandler = require('./middleware/errorHandler');

// Import models (triggers association setup)
require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const projectsRoutes = require('./routes/projects');
const shotsRoutes = require('./routes/shots');
const generateRoutes = require('./routes/generate');
const uploadsRoutes = require('./routes/uploads');
const exportRoutes = require('./routes/export');

const app = express();

// ---- Middleware ----
app.use(cors({
  origin: [config.frontendOrigin, 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());

// Static files: serve uploads via /files
fs.mkdirSync(config.uploadDir, { recursive: true });
app.use('/files', express.static(config.uploadDir));

// ---- Routes ----
app.use('/auth', authRoutes);
app.use('/projects', projectsRoutes);
app.use('/projects/:project_id/shots', shotsRoutes);
app.use('/projects/:project_id/shots/:shot_id', generateRoutes);
app.use('/projects/:project_id/shots/:shot_id', uploadsRoutes);
app.use('/projects/:project_id/export', exportRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ---- Error handler ----
app.use(errorHandler);

// ---- Start server ----
async function start() {
  try {
    await sequelize.sync(); // Auto-create tables
    console.log('✅ Database synced');

    app.listen(config.port, () => {
      console.log(`🚀 Storyboard API running on http://localhost:${config.port}`);
      console.log(`📖 Health check: http://localhost:${config.port}/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

start();
