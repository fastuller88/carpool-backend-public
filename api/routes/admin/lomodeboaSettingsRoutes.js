"use strict";
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');

module.exports = function(app) {
    var lomodeboaSettingsCompanyController = require("../../controllers/admin/lomodeboaSettingsCompanyController");
    var lomodeboaSubscribeController = require("../../controllers/admin/lomodeboaSubscribeController");
    // var lomodeboaConfigurationController = require('../controllers/lomodeboaConfigurationController');

    app.route("/lomodeboa/admin/settings/accounting_methods/country/:country")
        .get(middleware.ensureAuthenticated(roles.admin), lomodeboaSettingsCompanyController.getAccountingMethodsByCountry);

    app
        .route("/lomodeboa/subscribe")
        .post(lomodeboaSubscribeController.subscribe);        

  

};