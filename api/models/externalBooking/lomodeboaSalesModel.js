'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;


var SalesSchema = new Schema({
    _id: Schema.Types.ObjectId,
    booking: { type: Schema.Types.ObjectId, ref: 'External_Booking' },
    affiliate: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    date_created: Date,
    currency: {},
    value: Number,
    status: String
});

module.exports = mongoose.model('Sales', SalesSchema);