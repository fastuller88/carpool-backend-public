'use strict';
module.exports = function(app) {

  	var lomodeboaHolidayListControllers = require('../controllers/lomodeboaHolidayListController');

    app.route('/lomodeboa/holiday/next')
    	.get(lomodeboaHolidayListControllers.next_holidays)    		
};