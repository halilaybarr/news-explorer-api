const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');
const { errors } = require('celebrate');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { requestLogger, errorLogger } = require('./middleware/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const { ALLOWED_ORIGINS } = require('./utils/config');
const { startServer } = require('./utils/server');

const openApiSpec = yaml.load(
  fs.readFileSync(path.join(__dirname, 'docs', 'openapi.yaml'), 'utf8'),
);

const app = express();

// Trust reverse proxy (e.g., Nginx, Render, Cloudflare) for accurate client IPs
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// Global rate limiting
app.use(apiLimiter);

// CORS with optional origin allowlist
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
};
app.use(cors(corsOptions));

// Body parser with size limit
app.use(express.json({ limit: '10kb' }));

// Request logging
app.use(requestLogger);

// Interactive OpenAPI docs (relax CSP for Swagger UI assets)
app.get('/docs.json', (req, res) => res.json(openApiSpec));
app.use(
  '/docs',
  helmet({ contentSecurityPolicy: false }),
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, { customSiteTitle: 'News Explorer API Docs' }),
);

// Application routes
app.use(routes);

// Error logging
app.use(errorLogger);

// Celebrate validation error handler
app.use(errors());

// Centralized error handler
app.use(errorHandler);

if (require.main === module) {
  startServer(app).catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;
