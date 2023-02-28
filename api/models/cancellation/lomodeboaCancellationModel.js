"use strict";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;

var CancellationSchema = new Schema({
  _id: Schema.Types.ObjectId,
  company: {
    type: Schema.Types.ObjectId,
    ref: "Companies_",
  },
  values: [
    {
      id_tour: String,
      date_created: String,
      hours: Number,
      reason: String,
      rej_users: Number,
      cancel_users: Number,
      rej_boxes: Number,
      cancel_boxes: Number,
      rej_folders: Number,
      cancel_folders: Number,
      sanction: Boolean,
      is_driver: Boolean,
      passenger_cancel_seat: Number,
      passenger_cancel_box: Number,
      passenger_cancel_folder: Number,
    },
  ],
});

module.exports = mongoose.model("Cancellation", CancellationSchema);
