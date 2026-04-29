'use strict';

const sql = require('mssql');
const { getDbConfig } = require('./db.config');

async function execProc(procName, params = {}) {
  try {
    const dbConfig = getDbConfig();
    const pool = await sql.connect(dbConfig);

    const request = pool.request();

    // dynamic params
    for (let key in params) {
      request.input(key, params[key]);
    }

    const result = await request.execute(procName);

    return result;
  } catch (error) {
    console.error('SP Error:', error);
    throw error;
  }
}

module.exports = { execProc };