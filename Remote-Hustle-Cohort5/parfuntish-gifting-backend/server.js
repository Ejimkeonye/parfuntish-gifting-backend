// server.js
const express = require('express');
const cors = require('cors');
const env = require('./src/config/env');
const apiRoutes = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

app.use(cors({ origin: env.webUrl, credentials: true }));
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Parfuntish API is running',
    data: { status: 'ok', environment: env.nodeEnv, timestamp: new Date().toISOString() },
  });
});

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port}`);
});