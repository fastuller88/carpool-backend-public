"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var PaymentsSchema = {};
var DetailPaymentSchema = {};

PaymentsSchema = new Schema({
    _id: Schema.Types.ObjectId,
    id_booking: String,
    date_created: String,
    total: Number,
    status: String,
    client: {},
    agent: { type: Schema.Types.ObjectId, ref: 'Users' },
    channel: String,
    detail: [DetailPaymentSchema],
    id_company: Schema.Types.ObjectId
});

DetailPaymentSchema = new Schema({
    id_ticket: Schema.Types.ObjectId,
    track_name: String,
    seat_number: Number,
    name_passanger: String,
    type_passanger: String,
    total: Number
});

module.exports = mongoose.model("DetailPayment", DetailPaymentSchema);
module.exports = mongoose.model("Payments", PaymentsSchema);