'use strict';
var mongoose = require('mongoose');
const { smallerDependencies } = require('mathjs');
var Schema = mongoose.Schema;

var MeesagesSchema = new Schema({
    _id: Schema.Types.ObjectId,
    sender: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    receiver: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    tour: {
        id: String,
        departure: String,
        date: String,
        timezone: {
            zoneName: String
        },
        track: { id: String, origin: String, arrival: String }
    },
    booking: String,
    // booking: { type: Schema.Types.ObjectId, ref: 'External_Booking' },
    tour_user: {
        id: String,
        offer_comment: String //comment to replace deafault body in Offers
    },
    type: {
        type: String,
        default: ['notification']
    },
    subtype: String,
    date_created: String,
    status: {
        type: String,
        default: ['unread']
    },
    content: [{
        id: Schema.Types.ObjectId,
        title: String,
        body: String,
        date: String,
        sender: { type: Schema.Types.ObjectId, ref: 'Companies_' },
        receiver: { type: Schema.Types.ObjectId, ref: 'Companies_' }
    }]
});

module.exports = mongoose.model('Messages', MeesagesSchema);