'use strict';
const roles = require('../../services/roles');
var middleware = require('../../services/middleware');
module.exports = function(app) {
  	var lomodeboaRatingsControllers = require('../../controllers/ratings/lomodeboaRatingsController');
    app
   		.route('/lomodeboa/rating')
		.post(middleware.ensureAuthenticated(roles.admin), lomodeboaRatingsControllers.rating);			
	app
		.route('/lomodeboa/receivedratings')
		// .post(middleware.ensureAuthenticated(roles.admin), lomodeboaRatingsControllers.getReceivedRatesByUserId);
		.post(lomodeboaRatingsControllers.getReceivedRatesByUserId);
	app
		.route('/lomodeboa/doneratings')
		.post(middleware.ensureAuthenticated(roles.admin), lomodeboaRatingsControllers.getDoneRatesByUserId);		
	app
		.route('/lomodeboa/isdone')
		.post(middleware.ensureAuthenticated(roles.admin), lomodeboaRatingsControllers.isEvaluationDone);			 
};

