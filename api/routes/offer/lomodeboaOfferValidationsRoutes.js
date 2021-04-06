"use strict";
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');

module.exports = function(app) {
    var lomodeboaOfferValidationsController = require("../../controllers/offer/lomodeboaOfferValidationsController");

    app
        .route("/lomodeboa/newoffer")
        .post(lomodeboaOfferValidationsController.addTourOffer);
    app
        .route("/lomodeboa/isofferdone")
        .post(lomodeboaOfferValidationsController.isOfferDone);
    app
        .route("/lomodeboa/rejectoffer")
        .post(lomodeboaOfferValidationsController.rejectOffer);
    app
        .route("/lomodeboa/tourofferstatus")
        .post(lomodeboaOfferValidationsController.getTourOfferStatus);
};