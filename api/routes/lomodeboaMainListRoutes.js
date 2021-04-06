'use strict';
module.exports = function(app) {
  var lomodeboaMainListControllers = require('../controllers/lomodeboaMainListController');

 //Principal
  app.route('/lomodeboa')
    .get(lomodeboaMainListControllers.app)
   
};