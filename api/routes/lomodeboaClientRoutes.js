'use strict';
const roles = require('../services/roles');
var middleware = require('../services/middleware');
module.exports = function(app) {
    var lomodeboaClientControllers = require('../controllers/lomodeboaClientController');

    //Obtener clientes
    app.route('/lomodeboa/client/:id/:company')
        .get(middleware.ensureAuthenticated(roles.admin, roles.agent), lomodeboaClientControllers.getClientById);
};