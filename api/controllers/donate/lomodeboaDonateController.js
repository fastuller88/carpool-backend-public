"use strict";

const mongoose = require("mongoose");
const Company = mongoose.model("Companies_");
const Payouts = mongoose.model("Payouts");
const Donate = mongoose.model("Donate");
const Booking = mongoose.model("External_Booking");
const answerCodes = require("../../../config/answer_codes.json");
const moment = require("moment-timezone");

exports.addDonate = async function (req, res) {
  console.log("Add Donate");
  const utc = "America/Guayaquil";
  const { companyId, amount } = req.body;
  const nowDate = moment().tz(utc).format();
  const newDonate = {
    date_created: nowDate,
    amount: amount,
  };

  console.log("data to save in donate model", newDonate);

  Donate.updateOne(
    { company: companyId },
    { $push: { values: newDonate } },
    { upsert: true },
    async (err) => {
      if (err) {
        console.log(
          "Error: " + answerCodes.COMPANY_UP_ERROR.message + err.toString()
        );
        res.send(err);
      } else {
        const data = await updateRankingDonate(companyId, amount);

        res
          .status(200)
          .send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
            data,
          });
      }
    }
  );
};

const updateRankingDonate = async (companyId, amountToAdd) => {
  const company = await Company.findOne({ _id: companyId });

  if (!company) return;

  const { amount, times } = company.ranking_donate;

  const totalBookedPassenger = await getTotalBooked(companyId);

  const totalToursCompletedDriver = await getToursCompleted(companyId);

  console.log("total booked passenger", totalBookedPassenger);
  console.log("total tours completed driver", totalToursCompletedDriver);

  const completed =
    Number(totalBookedPassenger) + Number(totalToursCompletedDriver);

  const timesToUpdate = Number(times) + 1;

  const amountToUpdate = Number(amount) + Number(amountToAdd);

  const points = amountToUpdate; //each dollar is a point

  let ranking = 0;

  if (completed === 0 && timesToUpdate > 0) {
    ranking = points;
  } else {
    ranking = Math.round((points / completed) * 100) / 100;
  }

  const dataToUpdate = {
    "ranking_donate.amount": amountToUpdate,
    "ranking_donate.times": timesToUpdate,
    "ranking_donate.ranking": ranking,
  };

  await Company.update({ _id: companyId }, dataToUpdate);

  return {
    ranking_donate: {
      amount: amountToUpdate,
      times: timesToUpdate,
      ranking: ranking,
    },
  };
};

const getTotalBooked = async (companyIdPassenger) => {
  const result = await Booking.aggregate([
    {
      $match: {
        "client.company": mongoose.Types.ObjectId(companyIdPassenger),
        status: "valid",
      },
    },
    {
      $count: "totalBooked",
    },
  ]);

  if (result.length === 0) return 0;

  const { totalBooked } = result[0];

  return totalBooked;
};

const getToursCompleted = async (companyIdDriver) => {
  const result = await Payouts.aggregate([
    {
      $match: {
        affiliate: mongoose.Types.ObjectId(companyIdDriver),
        status: "valid",
      },
    },
    {
      $group: {
        _id: "$tour",
      },
    },
    {
      $count: "totalToursCompleted",
    },
  ]);

  if (result.length === 0) return 0;

  const { totalToursCompleted } = result[0];

  return totalToursCompleted;
};
