var _ = require("underscore");
var mongoose = require("mongoose");
const moment = require("moment-timezone");
let Tour = mongoose.model("Tours");
const config = require("../../../config");
var frontend = config.URLWEB;

exports.getTours = async function (req, res) {

  console.log("Intentando recuperar tours de todas las empresas GLOBAL");
  const data = req.body;
  let startDate = data.departure;
  let endDate = data.dateEnd;
  let departureTime = "00:00";

  const tours = await getTours(startDate, endDate, departureTime);
};

const getTours = async (startDate, endDate, departureTime) => {

  console.log("obteniendo tour desde ", startDate, "hasta ", endDate);

  //TODO: CAMBIAR POR UTC DINAMICO DE LA EMPRESA
  const utcDeparture = "America/Guayaquil";
  const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");

  let dateEndConvert = moment(endDate, "DD-MM-YYYY").format("YYYY-MM-DD");

  let filter = {
    shortdate: { $gte: nowDate, $lte: dateEndConvert },
    cancelled: false,
  };

  Tour.find(filter)
    .populate(
      "id_company",
      "name domain ranking ranking_driver logo private name address web_shop web type who timetables"
    )
    .exec(function (err, data) {
      if (err) {
        res.status(500).send({ message: "Error al buscar horarios: ${err}" });
      } else {
        let len = data.length;
        console.log("Numero de tours resultado :" + len);
        let tracks = [];
        _.each(data, (tour) => {
          let comp = JSON.parse(JSON.stringify(tour.id_company));
          _.each(tour.route.tracks, (trk) => {
            let track = JSON.parse(JSON.stringify(trk));
            let logo = "";
            track.company = comp;
            track.idTour = tour._id;
            const isActiveSaleInternet = trk.prices.types[1].active;
            track.isActiveSaleInternet = isActiveSaleInternet;
            track.hasUnity = tour.unity ? true : false;
            const utcDeparture = track.lugar_origen.timezone
              ? track.lugar_origen.timezone.zoneName
              : "America/Guayaquil";
            const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let dateSalidaConvert = moment(startDate, "DD-MM-YYYY").format(
              "YYYY-MM-DD"
            );

            if (dateSalidaConvert.toString() == nowDate.toString()) {
              let lead = tour.lead;
              departureTime = moment().add(lead, "m");
              departureTime = moment(departureTime)
                .tz(utcDeparture)
                .format("HH:mm")
                .toString();
            }

            if (
              track.isbooking &&
              track.shortdate >= dateSalidaConvert &&
              track.shortdate <= dateEndConvert &&
              track.master_path
            ) {
              if (
                track.shortdate == dateSalidaConvert &&
                track.departure >= departureTime
              ) {
                tracks.push(track);
              } else if (track.shortdate > dateSalidaConvert) {
                tracks.push(track);
              }
            }
          });
        });

        let toursOrden = _.sortBy(tracks, "shortdate");

        res.send(toursOrden);
      }
    });
};
