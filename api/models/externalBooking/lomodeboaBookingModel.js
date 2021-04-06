"use strict";
const { boolean } = require("mathjs");
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var BookingSchema = {};
var Ticketschema = {};

BookingSchema = new Schema({
    _id: Schema.Types.ObjectId,
    id_booking: String,
    date_created: String,
    client: {
        company: { type: Schema.Types.ObjectId, ref: 'Companies_'},
        identity_type: String,
        identity_number: String,
        name: String,
        last_name: String,
        email: String,
        country: String,
    },
    tickets: [Ticketschema],
    subtotal: Number,
    ownFee: Number,
    taxes: Number,
    total: Number,
    currency:{},
    methodPayment:{},
    status: String,
    eval_req_sent : {
        type: Boolean,
        default : false
    }
});

Ticketschema = new Schema({
    id_ticket: String,
    id_booking: String,
    passanger_identity_type: String,
    passanger_identity_number: String,
    passanger_name: String,
    passanger_last_name: String,
    passanger_type: String,
    pasasnger_seat_number: String,
    passanger_email: String,
    passanger_country: String,
    details_packages: {
        description: {type: String, default: ''},
        receiver: {
            name: {type: String, default: ''},
            phone: {type: String, default: ''}
        }
    },
    company_affiliate: {
        tour:{
            _id: Schema.Types.ObjectId,
            company: { type: Schema.Types.ObjectId, ref: 'Companies_', useCreateIndex:true, },
            // track : String,
            time_departure: String,
            arrival_time: String,
            date_departure: String,
            duration_hours: String,
            duration_minutes: String,
            transport: {},
            track: {},
            stops: [],
            terms: String
        },
        name: String,
        domain: String,
        url_logo: String,
        local_logo: String,
    },
});

module.exports = mongoose.model("External_Booking", BookingSchema);