"use strict";

var mongoose = require("mongoose");
const { boolean } = require("mathjs");

var Schema = mongoose.Schema;

var RouteSchema = {};

var ScheduleSchema = {};

var PlaceSchema = {};

var CompanySchema = {};

var TransportSchema = {};

var TemaplateSchema = {};

var TimeTableSchema = {};

var DriverSchema = {};

var CommentsSchema = {};

CompanySchema = new Schema({
  _id: Schema.Types.ObjectId,
  idetification_document: {
    number: String,
    valid: {
      type: String,
      default: "initial",
    },
    file_name: String,
  },
  is_driver: {
    type: Boolean,
    default: false,
  },
  driving_license: {
    number: String,
    valid: {
      type: String,
      default: "initial",
    },
    file_name: String,
  },
  bio: {
    type: String,
    default: "",
  },
  name: {
    type: String,
  },
  last_name: {
    type: String,
  },
  birthday: String,
  ranking: {
    bad: {
      type: Number,
      default: 0,
    },
    regular: {
      type: Number,
      default: 0,
    },
    good: {
      type: Number,
      default: 0,
    },
    very_good: {
      type: Number,
      default: 0,
    },
    great: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  ranking_driver: {
    bad: {
      type: Number,
      default: 0,
    },
    regular: {
      type: Number,
      default: 0,
    },
    great: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  ranking_donate: {
    ranking: {
      type: Number,
      default: 0,
    },
    amount: {
      type: Number,
      default: 0,
    },
    times: {
      type: Number,
      default: 0,
    },
  },
  gender: String,
  comments: [CommentsSchema],
  total_comments: {
    type: Number,
    default: 0,
  },
  total_tours: {
    type: Number,
    default: 0,
  },
  type: {
    type: String,
  },
  preferences: {
    smoke: {
      type: String,
      default: "no",
    },
    pet_friendly: {
      type: String,
      default: "no",
    },
    music: {
      type: String,
      default: "yes",
    },
    talk: {
      type: String,
      default: "sometimes",
    },
  },
  legal_name: {
    type: String,
  },
  number_identification: {
    type: String,
  },
  domain: {
    type: String,
  },
  languages: [],
  alt_spellings: {},
  currencies: [
    {
      code: String,
      name: String,
      symbol: String,
    },
  ],
  timezones: {},
  address: {
    type: String,
  },
  country: {
    type: String,
  },
  email_notifications: {
    type: String,
  },
  email_support: {
    type: String,
  },
  phone: {
    number: String,
    dialcode: String,
    country: String,
    countrycode: String,
    requestid: String,
    valid: {
      type: String,
      default: "initial",
    },
  },
  email: {
    email: String,
    valid: {
      type: String,
      default: "initial",
    },
  },
  web: {
    type: String,
  },
  web_shop: {
    type: String,
  },
  logo: {
    type: String,
    default: "/static/img/background/user.svg",
  },
  status: {
    type: String,
    default: "valid",
  },
  private: {
    type: Boolean,
    default: false,
  },
  terms_service: {
    type: String,
  },
  date_created: {
    type: Date,
    default: Date.now,
  },
  date_last_update: {
    type: Date,
    default: Date.now,
  },
  payout: [],
  cancelled_tours: [],
  summary_cancellation_mode_driver: {
    rej_users: {
      type: Number,
      default: 0,
    },
    cancel_users: {
      type: Number,
      default: 0,
    },
    rej_boxes: {
      type: Number,
      default: 0,
    },
    cancel_boxes: {
      type: Number,
      default: 0,
    },
    rej_folders: {
      type: Number,
      default: 0,
    },
    cancel_folders: {
      type: Number,
      default: 0,
    },
    rate_uncancellation_mode_driver: {
      type: Number,
      default: 0,
    },
    number_positve_reservations_mode_driver: {
      type: Number,
      default: 0,
    },
  },
  summary_cancellation_mode_passenger: {
    seats: {
      type: Number,
      default: 0,
    },
    boxes: {
      type: Number,
      default: 0,
    },
    folders: {
      type: Number,
      default: 0,
    },
    number_positve_reservations_mode_passenger: {
      type: Number,
      default: 0,
    },
    rate_uncancellation_mode_passenger: {
      type: Number,
      default: 0,
    },
  },
  accounting: {
    method: { type: Schema.Types.ObjectId, ref: "Accounting_Methods" },
    name: String,
    credentials: [],
    connection: {
      type: Boolean,
      default: false,
    },
  },
  routes: [RouteSchema],
  transports: [TransportSchema],
  drivers: [DriverSchema],
  templates: [TemaplateSchema],
  timetables: [TimeTableSchema],
  messages: {
    type: Boolean,
    default: false,
  },
  // messages:[
  //   {
  //      id: Schema.Types.ObjectId,
  //      date: String
  //      sender: { type: Schema.Types.ObjectId, ref: 'Companies_' },
  //      body: String,
  //      type: String
  //   }
  // ]
});

CommentsSchema = new Schema({
  _id: Schema.Types.ObjectId,
  text: String,
  ranking: Number,
  ranking_driver: Number,
  date_created: String,
  company_who_comment: { type: Schema.Types.ObjectId, ref: "Companies_" },
});

TimeTableSchema = new Schema({
  _id: Schema.Types.ObjectId,
  name: String,
  active: Boolean,
  date_created: String,
});

TemaplateSchema = new Schema({
  _id: Schema.Types.ObjectId,
  name: String,
  active: Boolean,
  tours: [
    {
      _id: String,
      departure: String,
      overbooking: Boolean,
      lead: String,
      route: RouteSchema,
    },
  ],
});

TransportSchema = new Schema({
  _id: {
    type: Schema.Types.ObjectId,
  },
  number: String,
  plate: String,
  owner: String,
  floor: String,
  color: String,
  company: String,
  type: String,
  seats: [new Schema({ floor: Number, number: String })],
});

DriverSchema = new Schema({
  _id: Schema.Types.ObjectId,
  name: String,
  type_license: String,
  number_license: String,
});

PlaceSchema = new Schema({
  _id: {
    type: String,
  },
  administrative: {
    type: String,
  },
  city: {
    type: String,
  },
  country: {
    type: String,
  },
  countryCode: {
    type: String,
  },
  county: {
    type: String,
  },
  latlng: {
    lat: {
      type: String,
    },
    lng: {
      type: String,
    },
  },
  name: {
    type: String,
  },
  address: String,
  suburb: {
    type: String,
  },
  type: {
    type: String,
  },
  value: {
    type: String,
  },
  accounting: {},
});

RouteSchema = new Schema({
  _id: {
    type: Schema.Types.ObjectId,
  },
  trayecto: {
    type: String,
  },
  name: {
    type: String,
  },
  trayecto_corto: {
    type: String,
  },
  trayecto_extendido: {
    type: String,
  },
  // isreserva: {
  //   type: Boolean
  // },
  fecha_creacion: {
    type: Date,
    default: Date.now,
  },
  tracks: [ScheduleSchema],
});

ScheduleSchema = new Schema({
  _id: String,
  lugar_origen: [PlaceSchema],
  lugar_destino: [PlaceSchema],
  tramo: {
    type: String,
  },
  tramo_corto: {
    type: String,
  },
  tramo_extendido: {
    type: String,
  },
  hora_salida: {
    type: String,
  },
  duracion: {
    type: String,
  },
  isreservable: {
    type: Boolean,
  },
});

module.exports = mongoose.model("Companies_", CompanySchema);
module.exports = mongoose.model("Routes", RouteSchema);
module.exports = mongoose.model("Schedules", ScheduleSchema);
