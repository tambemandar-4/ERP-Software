'use strict';
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');

const app = express();

const PORT = Number(process.env.BP_SERVICE_PORT);
const bproutes = require('./src/routes/bp.routes');

app.use(express.json());
app.use('/bp', bproutes);



(async () => {
  try {
    app.listen(PORT, () => {
      console.log(`bp service listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start bp service:', error);
    process.exit(1);
  }
})();
