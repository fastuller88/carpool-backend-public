'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var OfficeSchema = new Schema({
  _id:  Schema.Types.ObjectId, 
  company: {type: Schema.Types.ObjectId, ref: 'Companies_'},
  address: String,
  name: {
    type: String,
  },
  city: {
    type: String,
  },  
  country: {
    type: String,
  }    
});

module.exports = mongoose.model('Offices', OfficeSchema);



