var mongoose = require("mongoose");
mongoose.Promise = global.Promise;
let urlDB = process.env.URL_DB;
let connection = mongoose.connect(urlDB, { useNewUrlParser: true });
var db = mongoose.connection;
db.on(
  "error",
  console.error.bind(console, "Error en la conexion de la base de datos:")
);
db.once("open", function callback() {
  console.log("bd escuchando");
});
