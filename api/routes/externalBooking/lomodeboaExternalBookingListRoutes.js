"use strict";
const roles = require("../../services/roles");
var middleware = require("../../services/middleware");

module.exports = function (app) {
  // var lomodeboaAffiliateAndPaymentsController = require('../../controllers/externalBooking/lomodeboaAffiliateAndPaymentsController');
  // var lomodeboaTourServicesController = require('../../controllers/externalBooking/lomodeboaTourServicesController');
  var lomodeboaBookingController = require("../../controllers/externalBooking/lomodeboaBookingController");
  var lomodeboaTicketsBookingController = require("../../controllers/externalBooking/lomodeboaTicketsBookingController");

  //registrar booking (booking en affiliate, pago, envio de email, registro en BCF)
  app
    .route("/lomodeboa/external/booking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaBookingController.booking
    );

  //consultar booking por el cliente
  app
    .route("/lomodeboa/external/booking/find/:idBooking")
    .get(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaTicketsBookingController.getBooking
    );

  //respuesta a la solicitud de viaje
  app
    .route("/lomodeboa/external/responserequestbooking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaBookingController.responseRequestBooking
    );

  //respuesta a la solicitud de viaje
  app
    .route("/lomodeboa/external/checkreqstatusbooking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaBookingController.checkReqStatusBooking
    );

  //verificar que no haya resevas sobre puestas
  app
    .route("/lomodeboa/external/checkoverlapbooking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaBookingController.checkOverlpaBooking
    );
};
