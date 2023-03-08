"use strict";
const roles = require("../services/roles");
var middleware = require("../services/middleware");
module.exports = function (app) {
  var lomodeboaHorarioListControllers = require("../controllers/lomodeboaHorarioListController");
  var lomodeboaPackagesController = require("../controllers/lomodeboaPackagesController");

  const nextBookedTour = require("../controllers/tours/lomodeboaNextBookedTour");

  const updateTourService = require("../controllers/tours/lomodeboaEditTourService");

  app
    .route("/lomodeboa/tour/nextbookedtour")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      nextBookedTour.getNextBookedTour
    );

  app
    .route("/lomodeboa/admin/booking/pay/packages")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaPackagesController.payBookingPackages
    );

  app
    .route("/lomodeboa/admin/tour/reload/packages/:idTour/:tramo/:idUser/:code")
    .get(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaPackagesController.getReloadPackagesOfTour
    );

  app
    .route("/lomodeboa/admin/folder/booking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaPackagesController.bookingFolder
    );

  app
    .route("/lomodeboa/admin/box/booking")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaPackagesController.bookingBox
    );

  app
    .route(
      "/lomodeboa/admin/tour/packages/:idTour/:tramo/:idUser/:code/:global"
    )
    .get(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaPackagesController.getPackagesOfTour
    );

  app
    .route("/lomodeboa/schedule/packages/find")
    // .post(middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global), lomodeboaHorarioListControllers.searchSchedules);
    .post(lomodeboaPackagesController.searchSchedulesPackages);

  app
    .route("/lomodeboa/schedule/find")
    // .post(middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global), lomodeboaHorarioListControllers.searchSchedules);
    .post(lomodeboaHorarioListControllers.searchSchedules);

  //agregar un booking posiblemente eliminar
  app
    .route("/lomodeboa/admin/booking/new")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.createBooking
    );

  //agregar un booking
  app
    .route("/lomodeboa/admin/seat/booking")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.bookingSeat
    );
  //obtener la lista de asientos ocupados y borrar los quen han caducado
  app
    .route("/lomodeboa/admin/tour/seats/:idTour/:tramo/:idUser/:code/:global")
    .get(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.getSeatsOfTour
    );

  //recargar la lista de asientos ocupados sin borrar los propios
  //:TODO: cambiar para que un super usuario pueda obtener
  app
    .route("/lomodeboa/admin/tour/reload/seats/:idTour/:tramo/:idUser/:code")
    .get(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.getReloadSeatsOfTour
    );
  // .get(lomodeboaHorarioListControllers.getReloadSeatsOfTour);

  // pagar booking
  app
    .route("/lomodeboa/admin/seat/booking/pay")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.payBookingSeat
    );

  //agregar un booking
  app
    .route("/lomodeboa/admin/seat/unbooking")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.unBookingSeat
    );

  //actualizar unity en un tour
  app
    .route("/lomodeboa/admin/tour/change_in_tour")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.changeInTour
    );

  // buscar todos los tours de un determinado dia para una empresa
  app
    .route("/lomodeboa/schedule/find/oneday")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.searchSchedulesOneDay
    );

  // buscar todos los tours de una empra filtrado por los inputs
  app
    .route("/lomodeboa/schedule/find/tours/filter")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent, roles.global),
      lomodeboaHorarioListControllers.getToursForCompanyFilter
    );

  // buscar un tour por id
  //:TODO: cambiar para que solo el rol de la app pueda acceder (creando un usuario de vayallevando con rol global)
  app
    .route("/lomodeboa/schedule/find/tours/getone")
    .post(lomodeboaHorarioListControllers.getOneTour);

  app
    .route("/lomodeboa/schedule/find/tours/getone/next")
    .post(lomodeboaHorarioListControllers.getOneTourNext);

  // buscar todos los tours-tickets de una empresa por filtros
  app
    .route("/lomodeboa/admin/tickets/find")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.findTickets
    );

  //recuperar un ticket
  app
    .route("/lomodeboa/admin/tickets/getTicket")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.getTicket
    );

  //recuperar un ticket
  app
    .route("/lomodeboa/admin/tickets/cancel")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.cancelTicket
    );

  // rebooking
  app
    .route("/lomodeboa/admin/seat/rebooking")
    .post(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.reBookingSeat
    );

  //obtener informacion del tack de un tour
  app
    .route("/lomodeboa/admin/tour/infotrack/:idTour/:tramo/:global")
    .get(
      middleware.ensureAuthenticated(roles.admin, roles.agent),
      lomodeboaHorarioListControllers.getTrackInfoFromTour
    );

  app
    .route("/lomodeboa/admin/seats/update")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      updateTourService.updateSeats
    );
};
