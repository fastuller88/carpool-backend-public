"use strict";
const roles = require("../services/roles");
var middleware = require("../services/middleware");
module.exports = function (app) {
  var lomodeboaBookingListControllers = require("../controllers/lomodeboaBookingListController");

  app
    .route("/lomodeboa/booking")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaBookingListControllers.create_booking
    );

  app
    .route("/lomodeboa/booking/:id_booking")
    .get(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaBookingListControllers.find_booking
    );

  // app.route('/lomodeboa/booking/verify/:id_booking')
  // 	.get(lomodeboaBookingListControllers.verify)
};
