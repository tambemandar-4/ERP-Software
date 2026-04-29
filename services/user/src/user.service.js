'use strict';

const { execProc } = require('../../../sql.query');

async function createUser(username, password) {
  const result = await execProc('core.sp_createuser', {
    username,
    password
  });

  const data = result.recordset?.[0];

  return {
    status: data?.Status,
    message: data?.Message
  };
}

async function loginUser(username, password) {
  const result = await execProc('core.sp_loginuser', {
    username,
    password
  });

  const data = result.recordset?.[0];

  return {
    status: data?.Status,
    message: data?.Message
  };
}

async function deleteuser(username) {
  const result = await execProc('core.sp_delte_user', {
    username
  });

  console.log('SP RESULT:', JSON.stringify(result, null, 2));

  const spData = result.recordset?.[0] || {};
  const message = spData.Message || spData.message || spData[''] || '';
  const status = spData.Status ?? spData.status ?? (message ? 1 : 0);
  
  return {
    status,
    message,
    data: {
      status,
      message
    }
  };
}

module.exports = {
  createUser,
  loginUser,
  deleteuser
};