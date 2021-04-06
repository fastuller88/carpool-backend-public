'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var PlacesSchema = new Schema({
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
  address: String,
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
  timezone:{} 
});

module.exports = mongoose.model('Places_', PlacesSchema);



