'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var SettingsSchema = new Schema({
    name: String,
    value: String,
    array_values: Array,

});

module.exports = mongoose.model('Settings', SettingsSchema);