var mongoose = require('mongoose');
mongoose.Promise = global.Promise;
let connection = null;
let urlDB = 'mongodb://localhost/carpoolDB';
if (process.env.NODE_ENV === 'production'){
	// urlDB = 'mongodb://127.0.0.1:27017/carpool_example';
	//urlDB = 'mongodb://127.0.0.1:27017/carpool_example';
  urlDB = 'mongodb://localhost/carpoolDB';

}
connection = mongoose.connect(urlDB, { useNewUrlParser: true });

var db = mongoose.connection;
db.on('error', console.error.bind(console, 'Error en la conexion de la base de datos:'));
db.once('open', function callback() {
    console.log("bd escuchando en modo " + (process.env.NODE_ENV));
});
