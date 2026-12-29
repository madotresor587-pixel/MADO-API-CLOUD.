import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 3000),
  name: process.env.APP_NAME || 'MADO API CLOUD',
  environment: process.env.NODE_ENV || 'development',
  adminKey: process.env.ADMIN_API_KEY,
  jwtSecret: process.env.JWT_SECRET,
  rateLimit: Number(process.env.API_RATE_LIMIT || 100),
  corsOrigin: process.env.CORS_ORIGIN || '*'
};

if (!config.jwtSecret || config.jwtSecret.length < 32) {
  console.error('ERROR: Configure JWT_SECRET dans .env');
  process.exit(1);
}

if (!config.adminKey || config.adminKey === 'CHANGE_THIS_ADMIN_KEY') {
  console.error('ERROR: Configure ADMIN_API_KEY dans .env');
  process.exit(1);
}
