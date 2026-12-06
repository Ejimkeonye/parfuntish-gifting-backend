require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  webUrl: process.env.WEB_URL || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET || 'parfuntish-dev-secret-change-in-prod',
};