"use strict";
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {

  var lomodeboaPaymentControllers = require('../controllers/lomodeboaPaymentController');
  app
    .route("/lomodeboa/admin/payment/company/tour/:idCompany/:idTour")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPaymentControllers.getPayments);

};


