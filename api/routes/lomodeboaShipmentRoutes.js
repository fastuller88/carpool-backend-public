'use strict';
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {

    var lomodeboaShipmentControllers = require('../controllers/lomodeboaShipmentController');

    //agregar encomienda a un tour
    app
        .route("/lomodeboa/admin/shipment/add")
        .post(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaShipmentControllers.addShipmentToTour);


    //buscar shipment por filtros
    app
        .route("/lomodeboa/admin/shipment/find")
        .post(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaShipmentControllers.findShipmments);


};