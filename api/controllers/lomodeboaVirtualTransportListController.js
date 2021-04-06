'use strict';

var mongoose = require('mongoose');

VirtualTransport = mongoose.model('VirtualTransport');

Booking = mongoose.model('Booking');

// endpoint para encontrar las reservas hechas o crear el transporte virtual
exports.find_virtual_transport = function(req, res) {

  const id_horario = req.params.id_horario
  const fecha_salida = req.params.fecha_salida
  const tramo =  req.params.tramo
  const tramoSplit = tramo.split(',')

  var isReservable = true

  console.log(tramoSplit)

  var seats = []

  //console.log(tramo)

  console.log("Intentado encontrar transporte con horario " + id_horario + " y fecha " + fecha_salida)

  VirtualTransport.find({
  $and: [ {"id_horario" : id_horario},
          {"fecha_salida" : fecha_salida}
        ]
        },function(err, vt){
          if(err)
            res.status(500).send({message: 'Error al ingresar Booking: ${err}'})

          if(vt.length > 0){
            //verificar los asientos libres en el tramo de interes
            for(var i=0; i < vt[0].asientos.length; i++){
              isReservable=true
              var numTramos = vt[0].asientos[i].tramo_reservado.length
              // Recorrer cada tramo
              for(var j=0; j < numTramos; j++){
                const nomTramo = vt[0].asientos[i].tramo_reservado[j].tramo
                const nomTramoSplit = nomTramo.split(",")
                // Para saber si hay dos tramos coincidentes en una reserva, el tramo no esta disponible
                var contadorTramos = 0
                // Recorrer cada elemento del tramo buscado y tramos reservados
                for(var k = 0;  k < tramoSplit.length; k++){
                  for(var l = 0;  l < nomTramoSplit.length; l++){
                    if(tramoSplit[k] == nomTramoSplit[l]){
                      contadorTramos= contadorTramos + 1
                    }
                    if(contadorTramos >= 2){
                      isReservable = false
                    }
                  }
                }
                if(!isReservable){
                  seats.push(vt[0].asientos[i])
                }
              }
            }
            //retorna solo los asientos ocupados
            res.status(200).send({message: 'Si esta creado', vt: seats})
          }else{

              //const new_seat = {numero_asiento: "0", tramo_reservado: {tramo:"Heaven, Hell"}}
              const new_vt = new VirtualTransport({
                id_horario: id_horario,
                fecha_salida: fecha_salida,
                //asientos: new_seat
              });
              new_vt.save((err, virtualtransport) => {
                if (err)
                  res.status(500).send({message: 'Error al ingresar vt: ${err}'})
                res.status(200).send({message: 'OK', vt: virtualtransport})
              });
          }
        }
      );

};

//agregar reserva
exports.booking_virtual_transport = function(req, res) {

  console.log("Intentando reservar asiento")
  const id_horario = req.body.id_horario
  const fecha_salida = req.body.fecha_salida
  const numero_asiento = req.body.numero_asiento
  const id_booking = req.body.id_booking
  const isComprado = false

  //const numero_asiento = 10
  const tramo_reser =  {tramo: req.body.tramo, id_booking: id_booking, is_comprado: isComprado}

  //Verificamos si el asiento esta creado
  VirtualTransport.find({
    "id_horario" : id_horario,
    "fecha_salida":fecha_salida,
    "asientos.numero_asiento" : numero_asiento},
    function(err, vt) {
        //poner el número de asiento en el booking
        Booking.findOneAndUpdate({
          "_id" : id_booking},
          {$push : {"asientos": numero_asiento}},
          function(err, vt) {
          if(err)
            console.log("Error " + err)
          else
            console.log("Asiento agregado al booking document")

        });
      //ver si el asiento ya esta creado
      if(vt[0]){
        //si esta creado agregamos el tramo
        VirtualTransport.findOneAndUpdate({
          "id_horario" : id_horario,
          "fecha_salida":fecha_salida,
          "asientos.numero_asiento" : numero_asiento},
          {$push : {"asientos.$.tramo_reservado": tramo_reser}},
          function(err, vt) {
            if (err) res.status(500).send({message: 'Error al agregar tramo reserva: ${err}'});
          else
          //console.log(vt)
            res.status(200).send({message: "Tramo reserva ingresado correctamente"})
        });
      }
      //si no esta creado el asiento es necesario crearlo
      else{
        const new_seat = {numero_asiento: numero_asiento, tramo_reservado: tramo_reser}
        VirtualTransport.findOneAndUpdate({
          "id_horario" : id_horario,
          "fecha_salida":fecha_salida},
          {$push : {"asientos": new_seat}},
          function(err, vt) {
            if (err) res.status(500).send({message: 'Error al agregar asiento: ${err}'});
          else
          //console.log(vt)
            res.status(200).send({message: "Asiento agregado correctamente"})
        });

      }





  });
};

//Quitar la reserva
exports.unbooking_virtual_transport = function(req, res) {

  console.log("Intentando quitar reservar de asiento")
  const id_horario = req.body.id_horario
  const fecha_salida = req.body.fecha_salida
  const numero_asiento = req.body.numero_asiento
  const tramo_reser =  {tramo: req.body.tramo}
  const id_booking = req.body.id_booking

  VirtualTransport.findOneAndUpdate({
    "$and":[
      {"id_horario" : id_horario},
      {"fecha_salida": fecha_salida},
      {"asientos.numero_asiento" : numero_asiento}
    ]},
    {$pull : {"asientos.$.tramo_reservado": tramo_reser}},
    function(err, vt) {
      if (err) {
        res.status(500).send({message: 'Error al eliminar tramo reserva: ${err}'});

      }else{
        //poner el número de asiento en el booking
        Booking.findOneAndUpdate({
          "_id" : id_booking},
          {$pull : {"asientos": numero_asiento}},
          function(err, vt) {
          if(err)
            console.log("Error " + err)
          else
            console.log("Asiento quitado del booking document")

        });
        res.status(200).send({message: "Tramo reserva eliminado correctamente"})
      }
    });

};




