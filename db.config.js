'use strict';
const console = require('console');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });


function toBool(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  const v = String(value).trim().toLowerCase();
  if (['1', 'true', 'yes', 'y', 'on'].includes(v)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(v)) return false;
  return fallback;
}

function toInt(v, fallback) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
}

function getDbConfig() {
  const server = process.env.DB_HOST;
  const instanceName = process.env.DB_INSTANCE;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;

  if (!server || !user || !password || !database) {
     throw new Error('Database server and database name are required');
  }

  const encrypt = toBool(process.env.DB_ENCRYPT, false);
  const trustServerCertificate = toBool(process.env.DB_TRUST_CERT, true);

  return {
    user,
    password,
    server,
    database,
    options: {
      instanceName,
      encrypt,
      trustServerCertificate,
    },
    pool: {
      max: toInt(process.env.DB_POOL_MAX, 10),
      min: toInt(process.env.DB_POOL_MIN, 0),
      idleTimeoutMillis: toInt(process.env.DB_POOL_IDLE_TIMEOUT_MS, 30000),
    },
    connectionTimeout: 15000,
    requestTimeout: 15000,
  };
}

module.exports = {
  getDbConfig,
};
