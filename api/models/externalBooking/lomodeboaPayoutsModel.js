'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;


var PayoutsSchema = new Schema({
    _id: Schema.Types.ObjectId,
    booking: { type: Schema.Types.ObjectId, ref: 'External_Booking' },
    code_booking: String,
    tour: String,
    affiliate: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    date_created: Date,
    currency: {},
    value: Number,
    status: {
        type: String,
        default: 'pending'
    },
    document: String

});

module.exports = mongoose.model('Payouts', PayoutsSchema);