'use strict';

var mongoose = require('mongoose');

var Schema = mongoose.Schema;

var PlaceSchema = {}

var CompanyOfficesSchema = {}

CompanyOfficesSchema = new Schema({
  id_company: {type: Schema.Types.ObjectId, ref: 'Companies_'},
  offices: [PlaceSchema]

});

PlaceSchema = new Schema({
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
  latlng:{
    lat:{
      type: String
    },
    lng:{
      type: String
    }
  },
  name: {
    type: String,
  },
  suburb: {
    type: String,
  },
  type: {
    type: String,
  },
  value: {
    type: String,
  },
  timezone: {},
  accounting: {}
});


module.exports = mongoose.model('Company_Offices', CompanyOfficesSchema);
