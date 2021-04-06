'use strict';
var mongoose = require('mongoose');

let Payment = mongoose.model('Payments');

exports.getPayments = function(req, res) {
  const tourId = mongoose.Types.ObjectId(req.params.idTour);
  const companyId = mongoose.Types.ObjectId(req.params.idCompany);
  console.log('Intentando recuperar pagos para la empresa '+companyId +' para el tour' +tourId);
  Payment.find({"detail.id_tour":tourId, "id_company": companyId},
  	function(err, records) {
    if(err)
      res.send(err)
   else{
    res.json(records);
 	}
   });
};