"use strict";
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');


module.exports = function(app) {
    var lomodeboaAdminController = require("../../controllers/admin/lomodeboaAdminController");
    var lomodeboaSettingsController = require('../../controllers/admin/lomodeboaSettingsController');
    // var lomodeboaConfigurationController = require('../controllers/lomodeboaConfigurationController');

    //obtener configuraciones de buscarfly (iva, fee, etc...)
    app.route('/lomodeboa/admin/settings')
        .get(middleware.ensureAuthenticated(roles.admin), lomodeboaSettingsController.getSettings);    


    app.route("/lomodeboa/routes/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.newRoute);

    app
        .route("/lomodeboa/routes/update")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updateRoute);

    app
        .route("/lomodeboa/routes/delete")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.deleteRoute);

    app
        .route("/lomodeboa/admin/company/:id")
        .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaAdminController.findCompany);

    app
        .route("/lomodeboa/admin/company")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updateInfoCompany);

    app.route("/lomodeboa/upload")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.upload);



    //agregar un nuevo conductor
    app
        .route("/lomodeboa/admin/driver/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.newDriver);

    //actualizar un conductor
    app
        .route("/lomodeboa/admin/driver/update")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updateDriver);


    //eliminar una unidad de transporte
    app
        .route("/lomodeboa/admin/driver/delete")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.deleteDriver);


    //agregar un nueva unidad de tranporte a la compania
    app
        .route("/lomodeboa/admin/transport/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.newTransportUnity);

    //aregar un nueva unidad de tranporte a la compania
    app
        .route("/lomodeboa/admin/transport/update")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updateTransportUnity);

    //eliminar una unidad de transporte
    app
        .route("/lomodeboa/admin/transport/delete")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.deleteTransportUnity);

    //agregar un nueva unidad de tranporte a la compania
    app
        .route("/lomodeboa/admin/template/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.newTemplate);

    //agregar un nueva unidad de tranporte a la compania
    app
        .route("/lomodeboa/admin/template/update")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updateTemplate);

    //eliminar template
    app
        .route("/lomodeboa/admin/template/delete")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.deleteTemplate);

    //agregar un nuevo precio
    app
        .route("/lomodeboa/admin/price/new")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.newPrice);
    //actualizar precio
    app
        .route("/lomodeboa/admin/price/update")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.updatePrice);
    //actualizar precio
    app
        .route("/lomodeboa/admin/price/delete")
        .post(middleware.ensureAuthenticated(roles.admin), lomodeboaAdminController.deletePrice);

    //recuperar una ruta
    app
        .route("/lomodeboa/admin/find/route/:id/:route")
        .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaAdminController.findRoute);
    ////////////////////////////////////////////////////////////        






};