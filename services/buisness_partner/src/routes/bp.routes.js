  'use strict';
  
  const express = require('express');
  const bpcontrollers = require('../controllers/bp.controllers');
  const router = express.Router();
  
  router.post('/bpcreate', bpcontrollers.createbp);
  module.exports = router;