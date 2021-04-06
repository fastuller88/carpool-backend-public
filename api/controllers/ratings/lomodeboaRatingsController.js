"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require('moment-timezone');

let Company = mongoose.model("Companies_");
let CompanyFind = mongoose.model("Companies_");
let CompanyRank = mongoose.model("Companies_");
let CompanyRankUp = mongoose.model("Companies_");
let Tour = mongoose.model("Tours");
let Comment = mongoose.model("Comments");
let CommentUp = mongoose.model("Comments");
let NotifyUser = require('../../controllers/messages/lomodeboaMessagesController.js');
var answerCodes = require('../../../config/answer_codes.json');
var mailCodes = require('../../../config/mailnotification_codes.json');
var mailService = require('../../services/mail');
var mailContent = require('../../services/contentMail')
const { anySeries } = require("async");
const { response, query } = require("express");
const { number } = require("mathjs");

///////////////////////////RATE//////////////////////////////////////////

exports.rating = function(req, res) {
    console.log("Rating User/Driver");
    var data = req.body;
    Tour.findOne({ _id: data.tour.id }, (err, tourResp) => {
        if (err) {
            console.log('Error: ' + err.toString());
            res.send(err);
        } else {
            var evaluator = data.evaluator;
            var evaluated = data.evaluated;

            checkIsEvaluated(tourResp, data).then(function(result) {
                if (result == null) {
                    //If NULL: creates new Comment Document
                    console.log('Creating new Comment document');
                    let newComment = new Comment({
                        _id: mongoose.Types.ObjectId(),
                        company: evaluated,
                        comment: {
                            tour: data.tour,
                            company_who_comment: evaluator,
                            text: data.comment,
                            ranking: data.ranking,
                            ranking_driver: data.ranking_driver,
                            date_created: moment().tz(data.tour.timezone.zoneName).format().toString()
                        }
                    });
                    newComment.save((err, messa) => {
                        if (err) {
                            console.log(err)
                            res.status(500).send('${err}');
                        } else {
                            ////Update Ranking in COMPANY
                            console.log('Updating company ranking after new comment');
                            var r = getFieldNameRanking(data.ranking);
                            var rd = getFieldNameRankingDriver(data.ranking_driver);
                            var campo = data.ranking_driver == 0 ? getFieldNameRanking(data.ranking) : Object.assign(r, rd);

                            Company.updateOne({ _id: evaluated }, { $inc: campo }, (err, compan) => {
                                if (err) {
                                    console.log('Error: ' + answerCodes.COMPANY_UP_ERROR.message + err.toString());
                                    res.send(err);
                                } else {
                                    calculateAverage(evaluated);
                                    CompanyFind.findOne({ _id: evaluator }, (err, compResp) => {
                                        if (err) {
                                            console.log('Error: ' + err.toString());
                                        } else {
                                            if (compResp != null) {
                                                var messg = {
                                                    "sender": evaluator,
                                                    "senderName": compResp.name,
                                                    "receiver": evaluated,
                                                    "idTour": data.tour.id,
                                                    "departure": data.tour.departure,
                                                    "dateTour": data.tour.date,
                                                    "idTrack": data.tour.track.id,
                                                    "origin": data.tour.track.origin,
                                                    "arrival": data.tour.track.arrival,
                                                    "zoneName": data.tour.timezone.zoneName,
                                                    "typeMessage": "EVAL_RESULT",
                                                    "idBooking": "",
                                                };
                                                NotifyUser.newNotificationFunction(messg);
                                            } else {
                                                console.log('Rating: Error no evaluator company for new notification: ' + err.toString());
                                            }
                                        }
                                    });
                                    console.log(answerCodes.OK.message);
                                    res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
                                }
                            });
                        }
                    });
                } else if (result == false) {
                    //// IF FALSE: Comment document exists without evaluation yet
                    console.log("Updating Comment Document");
                    var upObj = {
                        tour: data.tour,
                        company_who_comment: evaluator,
                        text: data.comment,
                        ranking: data.ranking,
                        ranking_driver: data.ranking_driver,
                        date_created: moment().tz(data.tour.timezone.zoneName).format().toString()
                    };
                    CommentUp.findOneAndUpdate({ company: evaluated }, { $push: { comment: upObj } }, )
                        .exec(function(err, result) {
                            if (err) {
                                console.log('Error: ' + err.toString());
                                res.send(err);
                            } else {
                                ////Updating Company
                                console.log('Updating company ranking after updating comment');
                                var r = getFieldNameRanking(data.ranking);
                                var rd = getFieldNameRankingDriver(data.ranking_driver);
                                var campo = data.ranking_driver == 0 ? getFieldNameRanking(data.ranking) : Object.assign(r, rd);
                                Company.updateOne({ _id: evaluated }, { $inc: campo }, (err, compan) => {
                                    if (err) {
                                        console.log('Error: ' + answerCodes.COMPANY_UP_ERROR.message + err.toString());
                                        res.send(err);
                                    } else {
                                        calculateAverage(evaluated);
                                        CompanyFind.findOne({ _id: evaluator }, (err, compResp) => {
                                            if (err) {
                                                console.log('Error: ' + err.toString());
                                            } else {
                                                if (compResp != null) {
                                                    var messg = {
                                                        "sender": evaluator,
                                                        "senderName": compResp.name,
                                                        "receiver": evaluated,
                                                        "idTour": data.tour.id,
                                                        "departure": data.tour.departure,
                                                        "dateTour": data.tour.date,
                                                        "idTrack": data.tour.track.id,
                                                        "origin": data.tour.track.origin,
                                                        "arrival": data.tour.track.arrival,
                                                        "zoneName": data.tour.timezone.zoneName,
                                                        "typeMessage": "EVAL_RESULT",
                                                        "idBooking": "",
                                                    };
                                                    NotifyUser.newNotificationFunction(messg);
                                                } else {
                                                    console.log('Rating: Error no evaluator company for new notification: ' + err.toString());
                                                }
                                            }
                                        });
                                        console.log(answerCodes.OK.message);
                                        res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
                                    }
                                });
                            }
                        });

                } else {
                    ////// IF TRUE: Evaluation is already done
                    console.log(answerCodes.EVAL_EXISTS.message);
                    res.status(500).send({ code: answerCodes.EVAL_EXISTS.code, message: answerCodes.EVAL_EXISTS.message });
                }
            });

        }
    });
};

exports.getReceivedRatesByUserId = function(req, res) {
    console.log("Getting ratings by user id");
    var data = req.body;
    Comment.findOne({ company: data.company }).populate('comment.company_who_comment', '_id name logo')
        .exec(function(err, comments) {
            if (err) {
                console.log('Error: ' + err.toString());
                res.send(err);
            } else {
                if (comments != null) {
                    console.log(answerCodes.OK.message);
                    res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message, data: comments });
                } else {
                    console.log(answerCodes.EVAL_EMPTY.message);
                    res.status(500).send({ code: answerCodes.EVAL_EMPTY.code, message: answerCodes.EVAL_EMPTY.message });
                }
            }
        });
};

exports.isEvaluationDone = function(req, res) {
    console.log("Checking if evaluation is already done");
    var data = req.body;
    Tour.findOne({ _id: data.tour.id }, (err, tourResp) => {
        if (err) {
            console.log('Error: ' + err.toString());
            res.send(err);
        } else {
            if (tourResp != null) {
                checkIsEvaluated(tourResp, data).then(function(result) {
                    if (result == null) {
                        console.log(answerCodes.COMPANY_NOT_FOUND.message);
                        res.status(200).send({ code: answerCodes.COMPANY_NOT_FOUND.code, message: answerCodes.COMPANY_NOT_FOUND.message });
                    } else if (result) {
                        console.log(answerCodes.EVAL_EXISTS.message);
                        res.status(200).send({ code: answerCodes.EVAL_EXISTS.code, message: answerCodes.EVAL_EXISTS.message });
                    } else {
                        console.log(answerCodes.EVAL_NOT_DONE.message);
                        res.status(200).send({ code: answerCodes.EVAL_NOT_DONE.code, message: answerCodes.EVAL_NOT_DONE.message });
                    }
                });
            } else {
                console.log(answerCodes.TOUR_NOT_FOUND.message);
                res.status(200).send({ code: answerCodes.TOUR_NOT_FOUND.code, message: answerCodes.TOUR_NOT_FOUND.message });
            }
        };
    })
}

exports.getDoneRatesByUserId = function(req, res) {
    console.log("Getting done ratings by user id");
    var data = req.body;
    Comment.find({ comment: { $elemMatch: { company_who_comment: data.company } } }).populate('comment.company_who_comment', '_id name logo')
        .populate('company', '_id name logo')
        .exec(function(err, comments) {
            if (err) {
                console.log('Error: ' + err.toString());
                res.send(err);
            } else {
                //console.log("COMMENTS: " + comments);
                if (comments.length > 0 && comments != null) {
                    for (var i = 0; i < comments.length; i++) {
                        comments[i].comment = comments[i].comment.filter(item => item.company_who_comment._id == data.company);
                    }
                    console.log(answerCodes.OK.message);
                    res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message, data: comments });
                } else {
                    console.log(answerCodes.EVAL_EMPTY.message);
                    res.status(500).send({ code: answerCodes.EVAL_EMPTY.code, message: answerCodes.EVAL_EMPTY.message });
                }
            }
        });
};

///////////////////////// FUNCTIONS  //////////////////////////////////
function checkIsEvaluated(tour, data) {
    /////Checks if the evaluation is already done
    //////NULL no existe company en Collecion Comments/ TRUE ya evaluo/ FALSE no evaluado aun
    var evaluator = data.evaluator;
    var evaluated = data.evaluated;

    return new Promise(function(resolve, reject) {
        Comment.findOne({ company: evaluated, }, (err, comm) => {
            if (err) {
                console.log('Error Is Evaluated function: ' + err.toString());
                //return null;
            } else {
                var resp;
                if (comm != null) {
                    resp = false;
                    for (var i = 0; i < comm.comment.length; i++) {
                        if (comm.comment[i].company_who_comment == evaluator && comm.comment[i].tour.id == data.tour.id && comm.comment[i].tour.track.id == data.tour.track.id) {
                            resp = true;
                        }
                    }
                } else {
                    resp = null;
                }
                resolve(resp)
            }
        });
    });
}

function getFieldNameRanking(num) {
    switch (num) {
        case 1:
            return { "ranking.bad": 1, "total_comments": 1 };
        case 2:
            return { "ranking.regular": 1, "total_comments": 1 };
        case 3:
            return { "ranking.good": 1, "total_comments": 1 };
        case 4:
            return { "ranking.very_good": 1, "total_comments": 1 };
        case 5:
            return { "ranking.great": 1, "total_comments": 1 };
    }
}

function getFieldNameRankingDriver(num) {
    switch (num) {
        case 1:
            return { "ranking_driver.bad": 1 };
        case 2:
            return { "ranking_driver.regular": 1 };
        case 3:
            return { "ranking_driver.great": 1 };
    }
}

function calculateAverage(company) {
    //db.getCollection('companies_').updateOne({_id: "5f2c55e43b29b40477ae2b42"}, { $set: { "ranking.total" : { $avg: ["ranking.bad", "ranking.regular", "ranking.good", "ranking.very_good", "ranking.great"] }}})
    CompanyRank.findOne({ _id: company }, (err, comp) => {
        if (err) {
            console.log('Error: ' + err.toString());
            //res.send(err);
        } else {
            if (comp != null) {
                console.log('Calculation Average Ranking');

                var denom = (comp.ranking.bad + comp.ranking.regular + comp.ranking.good + comp.ranking.very_good + comp.ranking.great) == 0 ? 1 : (comp.ranking.bad + comp.ranking.regular + comp.ranking.good + comp.ranking.very_good + comp.ranking.great);
                var denomDriv = (comp.ranking_driver.bad + comp.ranking_driver.regular + comp.ranking_driver.great) == 0 ? 1 : (comp.ranking_driver.bad + comp.ranking_driver.regular + comp.ranking_driver.great);

                var total = (((comp.ranking.bad * 1) + (comp.ranking.regular * 2) + (comp.ranking.good * 3) + (comp.ranking.very_good * 4) + (comp.ranking.great * 5)) /
                    denom).toFixed(1);

                var totalDriv = (((comp.ranking_driver.bad * 1) + (comp.ranking_driver.regular * 2) + (comp.ranking_driver.great * 3)) /
                    denomDriv).toFixed(1);

                CompanyRankUp.findOneAndUpdate({ "_id": company }, { $set: { "ranking.total": total, "ranking_driver.total": totalDriv } }, )
                    .exec(function(err, result) {
                        if (err) {
                            console.log('Error: ' + err.toString());
                            //res.send(err);
                        } else {
                            console.log('Averages updated');
                        }
                    })

            } else {
                console.log('Company not found.');
            }
        }
    });
}