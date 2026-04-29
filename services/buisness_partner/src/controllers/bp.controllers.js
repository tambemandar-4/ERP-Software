'use strict';

const userService = require('../bp.service');

async function createbp(req, res) {
  try {
    const { cardname,
            customer_group,	
            contact_no,
            email,
            billtoaddress,
            shiptoaddress,
            bankcode,
            bankname,
            bp_currency,
            paymenttearm,
            createuser} = req.body;

    const result = await userService.createbp(cardname,
                                            customer_group,	
                                            contact_no,
                                            email,
                                            billtoaddress,
                                            shiptoaddress,
                                            bankcode,
                                            bankname,
                                            bp_currency,
                                            paymenttearm,
                                            createuser);

   return res.status(200).json({
      success: result.status === 1,
      message: result.message,
      data: result.data || result//null
    });

  } catch (error) {
    console.log('CREATE BP ERROR:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
}

module.exports = {
  createbp
};
