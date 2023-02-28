require("dotenv").config();
var express = require("express");
var app = express();
var db = require("./db");
var cors = require("cors");
const fileUpload = require("express-fileupload");
const admin = require("firebase-admin");

const serviceAccount = require("./EXAMPLE_CREDENTIAL_453A6A56_NOT_VALID-firebase-adminsdk-ek3pj-9c75dbecee.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

//var authenticate = require ("./api/services/authentication"); // middleware for doing authentication

Usuario = require("./api/models/lomodeboaUserModel");
Place = require("./api/models/lomodeboaPlaceModel");
Companie = require("./api/models/lomodeboaCompanieModel");
TransportType = require("./api/models/config/lomodeboaTransportType");
Trayecto = require("./api/models/lomodeboaCompanieModel");
Horario = require("./api/models/lomodeboaCompanieModel");
Booking = require("./api/models/lomodeboaBookingModel");
VirtualTransport = require("./api/models/lomodeboaVirtualTransportModel");
Holiday = require("./api/models/lomodeboaHolidayModel");
Messages = require("./api/models/messages/lomodeboaMessagesModel");
Cancellation = require("./api/models/cancellation/lomodeboaCancellationModel");
// AccountingMethods = require('./api/models/lomodeboaAccountingMethodsModel');

require("./api/models/lomodeboaCompanyModel");
require("./api/models/lomodeboaCompanyPlacesModel");
require("./api/models/lomodeboaPlacesModel");
require("./api/models/lomodeboaTimeTableModel");
require("./api/models/lomodeboaPaymentsModel");
require("./api/models/lomodeboaClientsModel");
require("./api/models/lomodeboaOfficesModel");
require("./api/models/lomodeboaAccountingMethodsModel");
require("./api/models/messages/lomodeboaMessagesModel");
require("./api/models/config/lomodeboaSettingsModel");
require("./api/models/externalBooking/lomodeboaBookingModel");
require("./api/models/externalBooking/lomodeboaPayoutsModel");
require("./api/models/externalBooking/lomodeboaSalesModel");
require("./api/models/comments/lomodeboaCommentsModel");
require("./api/models/donate/lomodeboaDonateModel");
require("./api/models/cancellation/lomodeboaCancellationModel");

var bodyParser = require("body-parser");

//app.use(bodyParser.json());
//app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json({ limit: "50mb", extended: true }));
app.use(
  bodyParser.urlencoded({
    limit: "50mb",
    extended: true,
    parameterLimit: 50000,
  })
);

app.use(
  fileUpload({
    limits: { fileSize: 50 * 1024 * 1024 },
  })
);

app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Access-Control-Allow-Headers, Origin, Authorization, X-Requested-With, Content-Type, Accept, X-Auth-Token, X-CSRF-TOKEN, Access-Control-Request-Method"
  );
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  res.header("Access-Control-Allow-Credentials", true);
  next();
});

var routesUser = require("./api/routes/lomodeboaUserListRoutes");
var routesMain = require("./api/routes/lomodeboaMainListRoutes");
var routesPlace = require("./api/routes/lomodeboaPlaceListRoutes");
var routesCompany = require("./api/routes/lomodeboaCompanyListRoutes");
var routesBooking = require("./api/routes/lomodeboaBookingListRoutes");
var routesVirtualTransport = require("./api/routes/lomodeboaVirtualTransportListRoutes");
var routesHoliday = require("./api/routes/lomodeboaHolidayListRoutes");
var routesAdmin = require("./api/routes/admin/lomodeboaAdminRoutes");
var routesSchedule = require("./api/routes/lomodeboaHorarioListRoutes");
var routesTimeTable = require("./api/routes/lomodeboaTimeTableRoutes");
var routesPayment = require("./api/routes/lomodeboaPaymentRoutes");
var routesGlobal = require("./api/routes/global/lomodeboaGlobalRoutes");
var routesClient = require("./api/routes/lomodeboaClientRoutes");
var routesOffice = require("./api/routes/lomodeboaOfficeRoutes");
var routesSettings = require("./api/routes/admin/lomodeboaSettingsRoutes");
var routesShipment = require("./api/routes/lomodeboaShipmentRoutes");
var routesCancellations = require("./api/routes/cancellations/lomodeboaCancellationsListRoutes");
var routesMessages = require("./api/routes/messages/lomodeboaMessagesListRoutes");
var routesSMS = require("./api/routes/messages/lomodeboaSMSListRoutes");
var routesRatings = require("./api/routes/ratings/lomodeboaRatingsListRoutes");
var routesExternalBooking = require("./api/routes/externalBooking/lomodeboaExternalBookingListRoutes");
var routesOffer = require("./api/routes/offer/lomodeboaOfferRoutes");
var routesOfferValidations = require("./api/routes/offer/lomodeboaOfferValidationsRoutes");
var routesDonate= require("./api/routes/donate/lomodeboaDonateListRoute");

routesUser(app);
routesMain(app);
routesPlace(app);
routesCompany(app);
routesBooking(app);
routesVirtualTransport(app);
routesHoliday(app);
routesAdmin(app);
routesSchedule(app);
routesTimeTable(app);
routesPayment(app);
routesGlobal(app);
routesClient(app);
routesOffice(app);
routesSettings(app);
routesShipment(app);
routesCancellations(app);
routesMessages(app);
routesSMS(app);
routesRatings(app);
routesExternalBooking(app);
routesOffer(app);
routesOfferValidations(app);
routesDonate(app);

//app.use(authenticate);

module.exports = app;
