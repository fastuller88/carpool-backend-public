"use strict";
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');

module.exports = function(app) {
  var lomodeboaGlobalController = require("../../controllers/global/lomodeboaGlobalController");

  //recuperar datos minimos de la empresa
  app
    .route("/lomodeboa/global/list/companies")
    .get(middleware.ensureAuthenticated(roles.global, roles.super), lomodeboaGlobalController.listAllCompanies);

  //recuperar siguientes tours de todas las empresas
  app
    .route("/lomodeboa/global/all/tours")
    .post(lomodeboaGlobalController.getNextToursAllCompanies);    

  //recuperar siguientes tours y tracks de todas las empresas
  app
    .route("/lomodeboa/global/all/tracks")
    .post(lomodeboaGlobalController.getAllNextTours);        

   //perfil publico
  app
    .route("/lomodeboa/profile/:idCompany")
    .get(lomodeboaGlobalController.getProfile);



};
