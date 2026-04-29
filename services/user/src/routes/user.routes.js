'use strict';

const express = require('express');
const usercontrollers = require('../controllers/user.controllers');
const router = express.Router();

router.post('/createuser', usercontrollers.createUser);
router.get('/loginuser', usercontrollers.loginUser);
router.delete('/deleteuser', usercontrollers.deleteuser);
module.exports = router;