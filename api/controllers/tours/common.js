const moment = require("moment-timezone");
const URL_IMAGES = process.env.URL_IMAGES;
var _ = require("underscore");
moment.locale("es");

function formatteTours(tours) {
  return tours.map((tour) => formattTour(tour));
}

exports.formatteTours = formatteTours;
exports.formatTour = formattTour;
exports.formatDepartureDate = formattedDate;

function formattTour(tour) {
  const departureDate = formattedDate(tour.shortdate);
  const isDriver = checkIsDriver(tour.modal_tour);
  const isPackage = checkIsPackage(tour.modal_tour);
  const total = getTotal(isPackage, tour);
  const currency = "$";
  const isPassengersPackages = tour.modal_tour.includes("passangers-packages");
  const isOnlyPassengers = tour.modal_tour.includes("passangers");
  const isOnlyPackages = tour.modal_tour === "packages";
  const amountFree = getAmountFree(isPackage, tour);
  const descriptionPassenger = getDesPassenger(amountFree);
  const arrivalTime = tour.arrival_time ? formattedTime(tour.arrival_time) : "";

  return {
    ...tour,
    departureDate,
    isDriver,
    isPackage,
    total,
    currency,
    isPassengersPackages,
    isOnlyPackages,
    isOnlyPassengers,
    descriptionPassenger,
    amountFree,
    arrivalTime,
  };
}

function getAmountFree(isPackage, tour) {
  const amountFree = tour.amount_seats_unity - tour.amount_seats_booking;

  if (isPackage) {
    return tour.packages.box.total + tour.packages.folder.total;
  }

  return amountFree;
}

function getDesPassenger(val) {
  let res = val == 1 ? "asiento libre" : "asientos libres";
  return val + " " + res;
}

const getTotal = (isPackage, tour) => {
  console.log("price========>", tour.packages);
  try {
    return isPackage
      ? tour.packages.folder.total > 0
        ? tour.packages.folder.price
        : tour.packages.box.price
      : tour.prices.types[0].types.adult.value;
  } catch (e) {
    return 0;
  }
};

function checkIsDriver(modalTour) {
  return !modalTour.includes("-user");
}

function checkIsPackage(modalTour) {
  const isDriver = !modalTour.includes("-user");

  if (isDriver) {
    return modalTour === "packages";
  } else {
    return modalTour === "packages-user";
  }
}

function getDesPassengerReq(val) {
  let res = val == 1 ? "asiento" : "asientos";
  return "Necesito " + val + " " + res;
}

function getDesPackageReq(val) {
  let res = val == 1 ? "encomienda" : "encomiendas";
  return "Necesito enviar " + val + " " + res;
}

function formattedDate(date) {
  return moment(date).format("dddd D MMM");
}

function formattedTime(time) {
  return time.split(":")[0] + ":" + time.split(":")[1];
}

function getTimeArrived(val) {
  return val.substring(0, 5);
}

function populateBookings(seats) {
  let bktg = [];
  _.each(seats, (seat) => {
    _.each(seat.booking_tracks, (bkt, index) => {
      if (bkt.is_payment && bkt.status == "paid" && bkt.req_status == "ok") {
        bkt.main_passanger.track = bkt.track;
        bkt.main_passanger.code = `${bkt.main_passanger._id}${bkt.track}`;
        bktg.push(bkt.main_passanger);
      }
    });
  });

  bktg = _.uniq(bktg, "code");

  return bktg;
}

function formatAutomatic(automatic) {
  return {
    icon: automatic ? "fas fa-bolt" : "fas fa-bolt",
    color: automatic ? "textgreen" : "textpres3",
    text: automatic
      ? "Aceptación automática"
      : "Respuesta manual a la reserva (el conductor tiene un tiempo límite para contestar)",
  };
}

function getTrackInTour(tracks, idTrack) {
  let lineTour = [];

  lineTour = _.filter(tracks, (track) => {
    return track.tramo_secuencial;
  });

  lineTour = _.map(lineTour, (trackSecuential) => {

    if (tracks[idTrack]) {
      let isTrackPartOfPath = isTrackPartOfPathF(trackSecuential, [
        tracks[idTrack],
      ]);

      trackSecuential.isTrackPartOfPath = isTrackPartOfPath;

      return trackSecuential;
    }

    return null;
  });

  const departure = lineTour[0];
  const arrival = lineTour[lineTour.length - 1];
  let stops = [];

  if (lineTour.length > 1) {
    stops = _.filter(lineTour, (stop, index) => {
      return index > 0 && index < lineTour.length;
    });
  }

  return {
    departure,
    arrival,
    stops,
  };
}

function isTrackPartOfPathF(track, tracks) {
  const trackSplit = track.tramo_extendido.split(" - ");
  let isPart = false;
  if (tracks) {
    if (tracks.length > 0) {
      _.each(tracks, (track) => {
        const bktSplit = track.tramo_extendido.split(" - ");
        var contadorTramos = 0;
        _.each(bktSplit, (sectionBookingTrack) => {
          _.each(trackSplit, (sectionTrack) => {
            if (sectionTrack == sectionBookingTrack) contadorTramos++;
            if (contadorTramos >= 2) isPart = true;
          });
        });
      });
    }
  }
  return isPart;
}

exports.populateBookings = populateBookings;
exports.formatAutomatic = formatAutomatic;
exports.getTrackInTour = getTrackInTour;
