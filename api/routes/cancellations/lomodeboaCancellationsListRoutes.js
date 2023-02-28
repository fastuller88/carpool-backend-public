"use strict";
const roles = require("../../services/roles");
var middleware = require("../../services/middleware");
module.exports = function (app) {
  var lomodeboaCancellationsControllers = require("../../controllers/cancellations/lomodeboaCancellationsController");
  app
    .route("/lomodeboa/canceltour")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCancellationsControllers.cancelTour
    );

  app
    .route("/lomodeboa/cancelbooking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCancellationsControllers.cancelBooking
    );
};
