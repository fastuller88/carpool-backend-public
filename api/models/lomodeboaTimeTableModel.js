"use strict";
const { number, string } = require("mathjs");
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

//let RouteSchema = mongoose.model("Routes");

//let Company = require('./lomodeboaCompanyModel');


//let User = require('./lomodeboaUserModel');


var PaymentSchema = new Schema({
    id_payment: { type: Schema.Types.ObjectId, ref: 'Payments' },
    id_booking: String,
    channel: String,
    total: String,
    status: String
});


var BktSchema = new Schema({
    name: String,
    track: String,
    is_local_sale: Boolean,
    req_status: String,
    is_payment: Boolean,
    status: String,
    code: String,
    time_expire: Number,
    date_created: String,
    date_sale: String,
    id_ticket: Schema.Types.ObjectId,
    ticket_code: String,
    id_booking: String,
    seller: { type: Schema.Types.ObjectId, ref: 'Users' },
    main_passanger: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    number: String,
    departure: String,
    shortdate: String,
    id_tour: String,
    route: {},
    unity: {},
    driver: {},
    passanger: {},
    payments: [PaymentSchema]
});


var SeatSchema = new Schema({
    _id: Schema.Types.ObjectId,
    number: Number,
    booking_tracks: [BktSchema]
});

var ShipmentSchema = new Schema({
    _id: Schema.Types.ObjectId,
    track: {},
    is_local_sale: Boolean,
    is_payment: Boolean,
    status: String,
    date_created: String,
    // id_ticket: Schema.Types.ObjectId,
    ticket_code: String,
    seller: { type: Schema.Types.ObjectId, ref: 'Users' },
    whosend: {},
    whoreceive: {},
    payments: [PaymentSchema]
});




var TourSchema = new Schema({
    _id: Schema.Types.ObjectId,
    id_company: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    id_timetable: Schema.Types.ObjectId,
    date: String,
    shortdate: String,
    departure: String,
    lead: Number,
    overbooking: Boolean,
    views: {
        type: Number,
        default: 0
    },
    unity: {},
    packages: {},
    driver: {},
    active: {
        type: Boolean,
        default: true
    },
    cancelled: {
        type: Boolean,
        default: false
    },
    automatic_booking: {
        type: Boolean,
        default: false
    },
    comment: {
        type: String,
        default: ''
    },
    modal_tour: {
        type: String,
        default: "passangers"
    },
    modal_meeting: {
        type: String,
        default: "meeting"
    },
    money_seat: {
        type: Boolean,
        default: false,
    },
    money_package: {
        type: Boolean,
        default: false,
    },
    prices: {
        _id: Schema.Types.ObjectId,
        name: String
    },
    route: {},
    //amount_seats_booking: Number,
    date_created: String,
    company: {},
    seats: [SeatSchema],
    boxes: [SeatSchema],
    folders: [SeatSchema],
    shipments: [ShipmentSchema],
    offers: {
        max_offers: {
            type: Number,
            default: 6
        },
        accepted: {
            type: Boolean,
            default: false
        },
        invitations: [{
            company: { type: Schema.Types.ObjectId, ref: 'Companies_' },
            tour: { type: Schema.Types.ObjectId, ref: 'Tours' },
            track: {
                id: String,
                origin: String,
                arrival: String,
                zoneName: String
            },
            offer_comment: String,
            departure: String,
            date: String,
            date_invitation: String,
            status: String
        }]
    }
});




var CounterSchema = new Schema({
    _id: {
        type: String
    },
    id_company: Schema.Types.ObjectId,
    sequence_value: {
        type: Number
    }
})


module.exports = mongoose.model('Counters', CounterSchema);
module.exports = mongoose.model("Tours", TourSchema);
