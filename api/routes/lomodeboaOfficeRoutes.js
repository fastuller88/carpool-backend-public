"use strict";
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {

  var lomodeboaOfficeController = require('../controllers/lomodeboaOfficeController');
    //insertar una oficina (para facturacion)
    app
        .route("/lomodeboa/admin/office/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaOfficeController.newOffice);    

};


