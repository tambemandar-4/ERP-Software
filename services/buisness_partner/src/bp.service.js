'use strict';

const { execProc } = require('../../../sql.query');

async function createbp(cardname,
                        customer_group,	
                        contact_no,
                        email,
                        billtoaddress,
                        shiptoaddress,
                        bankcode,
                        bankname,
                        bp_currency,
                        paymenttearm,
                        createuser) {
  const result = await execProc('bp.sp_create_bp_master', {
                                cardname,
                                customer_group,	
                                contact_no,
                                email,
                                billtoaddress,
                                shiptoaddress,
                                bankcode,
                                bankname,
                                bp_currency,
                                paymenttearm,
                                createuser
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
  createbp

};
