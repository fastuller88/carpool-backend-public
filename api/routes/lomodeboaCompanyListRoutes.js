"use strict";
const roles = require("../services/roles");
var middleware = require("../services/middleware");
module.exports = function (app) {
  var lomodeboaCompanieListControllers = require("../controllers/lomodeboaCompanyController");
  var lomodeboaConfigurationController = require("../controllers/lomodeboaConfigurationController");

  //Obtener lugares
  app
    .route("/lomodeboa/companies")
    .get(lomodeboaCompanieListControllers.list_all_companies);

  app
    .route("/lomodeboa/companies/trayectos/:lugar_salida/:lugar_destino")
    .get(lomodeboaCompanieListControllers.list_companies_for_trayecto);

  app
    .route("/lomodeboa/config/vehicle/types")
    .get(lomodeboaConfigurationController.getTransportType);

  app
    .route("/lomodeboa/company/find/:idCompany")
    .get(lomodeboaCompanieListControllers.find_company);

  app
    .route("/lomodeboa/emailvalidationrequest")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCompanieListControllers.emailValidationRequest
    );

  app
    .route("/lomodeboa/phonemanualvalidatiorequest")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCompanieListControllers.phoneManualValidationRequest
    );

  app
    .route("/lomodeboa/emailvalidation")
    .get(lomodeboaCompanieListControllers.emailValidation);

  app
    .route("/lomodeboa/phonemanualvalidation")
    .get(lomodeboaCompanieListControllers.phoneManualValidation);

  app
    .route("/lomodeboa/licensevalidationrequest")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCompanieListControllers.licenseValidationRequest
    );

  app
    .route("/lomodeboa/licensevalidation")
    .get(lomodeboaCompanieListControllers.licenseValidation);

  app
    .route("/lomodeboa/identificationvalidationrequest")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCompanieListControllers.identificationValidationRequest
    );

  app
    .route("/lomodeboa/identificationvalidation")
    .get(lomodeboaCompanieListControllers.identificationValidation);

  app
    .route("/lomodeboa/modaluser")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaCompanieListControllers.changeModalUser
    );
};
