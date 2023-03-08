const mongoose = require("mongoose");
const Tour = mongoose.model("Tours");

exports.updateSeats = async (req, res) => {
  try {
    console.log("Update number seats tour");
    const data = req.body;
    const companyId = data.companyId;
    const tourId = data.tourId;
    const numberSeats = data.numberSeats;

    const result = await Tour.updateOne(
      {
        _id: tourId,
        id_company: companyId,
      },
      {
        $set: { "unity.seats.0.number": numberSeats },
      }
    );

    console.log("result update seats", result);

    res.status(200).send({ message: "OK" });
  } catch (err) {
    console.log("Error updating seats on tour", err);

    res.status(500).send(err);
  }
};
