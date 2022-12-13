const moment = require("moment-timezone");
const URL_IMAGES = process.env.URL_IMAGES;
moment.locale("es");

function formatteTours(tours) {
  console.log("Formating tours");
  return tours.map((tour) => formattTour(tour));
}

exports.formatteTours = formatteTours;

function formattTour(tour) {
  const departureDate = formattedDate(tour.shortdate);
  const isDriver = checkIsDriver(tour.modal_tour);
  const isPackage = checkIsPackage(tour.modal_tour);
  const total = getTotal(isPackage, tour);
  const currency = tour.prices.currency.symbol;
  const isPassengersPackages = tour.modal_tour.includes("passangers-packages");
  const isOnlyPassengers = tour.modal_tour.includes("passangers");
  const isOnlyPackages = tour.modal_tour === "packages";
  const amountFree = getAmountFree(isPackage, tour);
  const descriptionPassenger = getDesPassenger(amountFree);
  const arrivalTime = formattedTime(tour.arrival_time);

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
    arrivalTime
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
  return isPackage
    ? tour.packages.folder.price * 1
    : tour.prices.types[0].types.adult.value;
};

function checkIsDriver(modalTour) {
  return !modalTour.includes("-user");
}

function checkIsPackage(modalTour) {
  console.log("========", modalTour);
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
function getTotalPackage() {
  let totalValPack = this.tour.packages.folder.price * 1;
  // console.log(this.tour.packages.box.price)
  return totalValPack;
}
function getTimeArrived(val) {
  return val.substring(0, 5);
}
