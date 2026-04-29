'use strict';
require('dotenv').config();
const express = require('express');

const app = express();
const PORT = 3001;

const userRoutes = require('./src/routes/user.routes');

app.use(express.json());
app.use('/user', userRoutes);
app.use('/login', userRoutes);
app.use('/delete', userRoutes);

(async () => {
  try {
    app.listen(PORT, () => {
      console.log(`User service listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start user service:', error);
    process.exit(1);
  }
})();