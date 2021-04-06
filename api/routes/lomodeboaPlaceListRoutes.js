"use strict";
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {
  var lomodeboaPlaceListControllers = require("../controllers/lomodeboaPlaceListController");

  //Obtener lugares
  app
    .route("/lomodeboa/places")
    // .get(middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global), lomodeboaPlaceListControllers.list_all_places);
    .get(lomodeboaPlaceListControllers.list_all_places);

  //Obtener lugares por empresa
  app
    .route("/lomodeboa/company/places/:company")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPlaceListControllers.list_all_places_for_company);

  //Obtener lugares por empresa mas place city (busque da de recorridos)
  app
    .route("/lomodeboa/company/places_add_city/:company")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPlaceListControllers.list_all_places_for_company_add_city);

  //Obtener lugares por empresa
  app
    .route("/lomodeboa/company/places/domain/:domain")
    .get(middleware.ensureAuthenticatedForRemote(roles.global), lomodeboaPlaceListControllers.list_all_places_for_company_domain);    

  //Obtener lugares por empresa filtro
  app
    .route("/lomodeboa/company/places/filter/:place/:company")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPlaceListControllers.filter_places_company);

  //Obtener un lugar
  app
    .route("/lomodeboa/places/:lugar/:country")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPlaceListControllers.find_one_place);

  // Filtrar lugares
  app
    .route("/lomodeboa/places/filter/:place/:country")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaPlaceListControllers.filter_places);

  //ingresar un lugar en lugares companus
  app
    .route("/lomodeboa/places/new")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.save_new_place);

  //editar un lugar
  app
    .route("/lomodeboa/places/edit")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.editPlace);

  //eliminar un lugar
  app
    .route("/lomodeboa/places/delete")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.deletePlace);

 // ************************************** OFICINAS ************************************************

  //ingresar un lugar en lugares companus
  // app
  //   .route("/lomodeboa/offices/new")
  //   .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.newOffice);

  // //editar un lugar
  // app
  //   .route("/lomodeboa/offices/edit")
  //   .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.editOffice);

  // //eliminar un lugar
  // app
  //   .route("/lomodeboa/offices/delete")
  //   .post(middleware.ensureAuthenticated(roles.admin), lomodeboaPlaceListControllers.deleteOffice);
};
