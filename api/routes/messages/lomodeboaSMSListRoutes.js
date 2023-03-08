"use strict";
const roles = require("../../services/roles");
var middleware = require("../../services/middleware");
module.exports = function (app) {
  var lomodeboaSMSControllers = require("../../controllers/messages/lomodeboaSMSController");
  app
    .route("/lomodeboa/phonevalidation")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaSMSControllers.smsPhoneValRequest
    );
  app
    .route("/lomodeboa/phonevalresponse")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaSMSControllers.smsPhoneValResponse
    );
};
