'use strict';
var mongoose = require('mongoose');

var fs = require('fs');

//var t = require('../../trayecto.json');

//var h = require('../../horario2.json');

var trayecto = require('../../thing.json');


var empresa = require('../../empresas.json');


var jsonfile = require('jsonfile')


Place = mongoose.model('Places');

Companie = mongoose.model('Companies');

Trayecto = mongoose.model('Trayectos');

Horario = mongoose.model('Horarios');



var empresas = new Promise(function(resolve, reject) {
  
  for(var i=0; i< empresa.length; i++){
    var id_empresa = empresa[i]._id
    var actual_trayecto =[];
    for(var j=0; j< trayecto.length; j++){

        var id_trayecto = trayecto[j].id_empresa;

        if(empresa[i]._id == id_trayecto){       
          actual_trayecto.push(trayecto[j].trayecto);     
      }
    }
    empresa[i].trayecto = actual_trayecto;

  }
  resolve(empresa);

});


exports.list_all_places = function(req, res) {



  empresas.then(function(resultado) {

    
    fs.writeFile("thing2.json", JSON.stringify(resultado));



    //resultado = JSON.stringify(resultado)

    /*
    for(var i=0; i< resultado.length; i++){
        var id_empresa = resultado[i].id_empresa
        console.log("Iniciar escritura")
        Companie.findOneAndUpdate(
          {"_id": id_empresa}, 
          {$push : {trayecto: resultado[i].trayecto}}, 
          function(err, comp) {
          if (err){
            console.log(err)
          }
          else console.log(comp.trayecto);
          }); 
    }

    */

  }, function(reason) {
    console.log(reason); // Error!
  });

  
};



var trayectos = new Promise(function(resolve, reject) {
  
  for(var i=0; i< t.length; i++){
    var id_empresa = t[i].id_empresa

    var actual_ho =[];

    for(var j=0; j< h.length; j++){

        var id_trayecto_horario = h[j].id_trayecto;

        if(t[i].trayecto._id == id_trayecto_horario){

          var new_horario = {
            _id: h[j].horario._id,   
            hora_salida: h[j].horario.hora_salida, 
            precio: h[j].horario.precio,  
            dias: h[j].horario.dias,  
            tipo: h[j].horario.tipo,  
            duracion: h[j].horario.duracion,  
            isreserva: h[j].horario.isreserva 
          };
          actual_ho.push(new_horario);     
      }
    }

    t[i].trayecto.horario = actual_ho;

  }
  resolve(t);

});


