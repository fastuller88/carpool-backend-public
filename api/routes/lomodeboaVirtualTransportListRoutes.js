'use strict';
module.exports = function(app) {
  var lomodeboaVirtualTransportListControllers = require('../controllers/lomodeboaVirtualTransportListController');

    app.route('/lomodeboa/virtualtransport/:id_horario/:fecha_salida/:tramo')
    	.get(lomodeboaVirtualTransportListControllers.find_virtual_transport)    	

    app.route('/lomodeboa/virtualtransport/booking')
    	.post(lomodeboaVirtualTransportListControllers.booking_virtual_transport)    

    app.route('/lomodeboa/virtualtransport/unbooking')
    	.post(lomodeboaVirtualTransportListControllers.unbooking_virtual_transport)     	    	
};