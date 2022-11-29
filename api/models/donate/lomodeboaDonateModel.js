"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var DonateSchema = new Schema({
  _id: Schema.Types.ObjectId,
  company: {
    type: Schema.Types.ObjectId,
    ref: "Companies_",
    useCreateIndex: true,
  },
  values: [
    {
      date_created: String,
      amount: Number,
    },
  ],
});

module.exports = mongoose.model("Donate", DonateSchema);
