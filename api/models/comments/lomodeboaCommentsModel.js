'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var CommentsSchema = new Schema({
  _id: Schema.Types.ObjectId,
  company: { type: Schema.Types.ObjectId, ref: 'Companies_', useCreateIndex:true, },
  comment: [{
    tour: {
      id: String,
      departure: String,
      date: String,
      timezone: {
        zoneName: String
      },
      track: { id: String, origin: String, arrival: String }
    },
    company_who_comment: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    text: String,
    ranking: Number,
    ranking_driver: Number,
    date_created: String
  }]
});

module.exports = mongoose.model('Comments', CommentsSchema);
