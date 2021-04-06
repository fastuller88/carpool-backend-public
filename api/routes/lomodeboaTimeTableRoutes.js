"use strict";
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {
  var lomodeboaTimeTableControllers = require("../controllers/lomodeboaTimeTableController");

  app
    .route("/lomodeboa/admin/timetable/find/:companyId")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaTimeTableControllers.listTimeTable);

  //agregar un nueva unidad de tranporte a la compania
  app
    .route("/lomodeboa/admin/timetable/new")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.newTimeTable);

  //recuperar una timetable
  app
    .route("/lomodeboa/admin/find/tours/:id/:idTimeTable")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaTimeTableControllers.findTours);

  //agregar un nuevo timetable
  app
    .route("/lomodeboa/admin/timetable/update")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.updateTours);

  //recuperar una tours en timetable para un día
  app
    .route("/lomodeboa/admin/find/timetable/:id/:idTimeTable/:date")
    .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaTimeTableControllers.findToursInTimeTable);

  //delete tours in day
  app
    .route("/lomodeboa/admin/timetable/delete")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.deleteTours);
  //delete tours in day

  app
    .route("/lomodeboa/admin/timetable/delete_all")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.deleteTimeTable);

//******************************************************************//
  //agregar un nuevo tours
  app
    .route("/lomodeboa/admin/tours/new")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.newTour);


  //agregar un solo tour
  app
    .route("/lomodeboa/admin/timetable/tour/one/insert")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.addOneTour);

  //actualizar un solo tour
  app
    .route("/lomodeboa/admin/timetable/tour/one/update")
    .post(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaTimeTableControllers.updateOneTour);

  // eliminar un tour
  app
    .route("/lomodeboa/admin/timetable/tour/one/delete")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.deleteOneTour);


  // eliminar un time table de company
  app
    .route("/lomodeboa/admin/timetable/deleteEmpty")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.deleteEmptyTimeTable);

  // eliminar un time table de company
  app
    .route("/lomodeboa/admin/timetable/changeStatus")
    .post(middleware.ensureAuthenticated(roles.admin), lomodeboaTimeTableControllers.changeSatusTimeTable);



};
