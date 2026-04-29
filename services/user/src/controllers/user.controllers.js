'use strict';

const userService = require('../user.service');

async function createUser(req, res) {
  try {
    const { username, password } = req.body;

    const result = await userService.createUser(username, password);
    return res.status(200).json({
      success: result.status === 1,
      message: result.message
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


async function loginUser(req, res) {
  try {
    const { username, password } = req.body;

    const result = await userService.loginUser (username, password);
    return res.status(200).json({
      success: result.status === 1,
      message: result.message
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


module.exports = {
  createUser,
  loginUser
};


async function deleteuser(req, res) {
  try {
    const { username} = req.body;

    const result = await userService.deleteuser (username);
    return res.status(200).json({
      success: result.status === 1,
      message: result.message
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


module.exports = {
  createUser,
  loginUser,
  deleteuser
};