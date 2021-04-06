'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var AccountingMethodsSchema = new Schema({
  _id:  Schema.Types.ObjectId, 
  country: String,
  name: String,
  backward:[{
  	name: String,
  	url: String,
  	params: [],
  	results: {}
  }]
});

module.exports = mongoose.model('Accounting_Methods', AccountingMethodsSchema);



