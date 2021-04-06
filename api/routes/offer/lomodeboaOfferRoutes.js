"use strict";
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');

module.exports = function(app) {
  var lomodeboaOfferController = require("../../controllers/offer/lomodeboaOfferController");

  //recuperar tours(tracks) que coicidan con la solicitud
  app
    .route("/lomodeboa/offer/match")
    .post(lomodeboaOfferController.getMatchTrips);    

};
