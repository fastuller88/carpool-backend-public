'use strict';

var mongoose = require('mongoose');
const moment = require('moment')
//moment.locale('es');

Holiday = mongoose.model('Holidays');

exports.next_holidays = function(req, res) {

  console.log('Intentando recuperar fiestas');
  const date_min = moment().format('DD-MM-YYYY')
  const date_max = moment().add(60, 'days').format('DD-MM-YYYY')

  // console.log(date_min)
  // console.log(date_max)



  const query = {
    fecha_inicio:{
      "$gte" : date_min, 
      // "$lte" : date_max
    }
  }

  // const query = {
  //   $where: function () {
  //       var docDate = new Date(this.fecha_inicio);
  //       console.log(docDate)
  //       return (docDate >= new Date(date_min) && docDate <= new Date(date_max))
  //   }
  // }

  Holiday.find({}).limit(4).sort({ fecha_inicio: -1 }).exec(function(err, holidays) {
    if(err) res.send(err);
    // console.log(holidays)
    res.json(holidays);
   });

};

