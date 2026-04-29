'use strict';

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const logger = console;

const middleware = {
  requestId: (req, _res, next) => {
    req.id = Date.now().toString();
    next();
  },

  requestLogger: (logger) => (req, _res, next) => {
    logger.log(`${req.method} ${req.originalUrl}`);
    next();
  },

  errorHandler: (logger) => (err, _req, res, _next) => {
    logger.error(err);
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' }
    });
  }
};

const PORT = Number(process.env.API_GATEWAY_PORT || process.env.PORT || 3000);

function parseRoutes() {
  const defaults = {
    '/user': process.env.USER_SERVICE_URL || 'http://user:3001',
    '/login': process.env.USER_SERVICE_URL || 'http://user:3001',
    '/delete': process.env.USER_SERVICE_URL || 'http://user:3001',
    '/bp': process.env.BP_SERVICE_URL || 'http://bp:3002'
  };

  const raw = process.env.SERVICE_ROUTES;
  if (!raw) return defaults;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const normalized = {};

    for (const [route, target] of Object.entries(parsed)) {
      if (!route || !target) continue;

      const prefix = route.startsWith('/') ? route : `/${route}`;
      normalized[prefix] = String(target);
    }

    return Object.keys(normalized).length ? normalized : defaults;
  } catch (_err) {
    logger.warn('Invalid SERVICE_ROUTES JSON. Falling back to defaults.');
    return defaults;
  }
}

const routes = parseRoutes();

app.use(express.json({ limit: '1mb' }));
app.use(middleware.requestId);
app.use(middleware.requestLogger(logger));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'api-gateway',
    port: PORT,
    routes
  });
});

for (const [prefix, target] of Object.entries(routes)) {
  logger.info('Proxy route configured', { prefix, target });

  app.use(
    prefix,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      xfwd: true,
      proxyTimeout: 15000,
      timeout: 15000,

      on: {
        error(err, req, res) {
          logger.error('Proxy error', {
            route: prefix,
            target,
            method: req.method,
            path: req.originalUrl,
            message: err.message
          });

          if (!res.headersSent) {
            res.status(502).json({
              success: false,
              error: {
                code: 'BAD_GATEWAY',
                message: `Service unavailable for route ${prefix}`,
                details: { target }
              }
            });
          }
        }
      }
    })
  );
}

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'No gateway route matched this request',
      details: { availableRoutes: Object.keys(routes) }
    }
  });
});

app.use(middleware.errorHandler(logger));

app.listen(PORT, () => {
  logger.info(`API Gateway listening on port ${PORT}`);
});