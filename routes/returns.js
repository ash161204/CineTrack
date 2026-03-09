const moment = require('moment');
const express = require("express");
const router = express.Router();
const auth = require('../middleware/auth');
const { Rental } = require("../models/rental");
const { Movie } = require('../models/movie');
const Joi = require('joi');
const validator = require('../middleware/validate');


router.post("/", [auth, validator(validateReturn)], async (req, res) => {

    const rental = await Rental.findOne({
        'customer._id': req.body.customerId,
        'movie._id': req.body.movieId
    });
    
    if(!rental) return res.status(404).send('Not found any rental with customer and movie');

    if(rental.dateReturned) return res.status(400).send('rental is already processed');

    rental.dateReturned = new Date();
    const rentalDays =  moment().diff(rental.dateOut, 'days');
    rental.rentalFee = rentalDays * rental.movie.dailyRentalRate;
    await rental.save();

    await Movie.updateOne({ _id: rental.movie._id}, { $inc: { numberInStock: 1}});

    return res.status(200).send(rental);
});


function validateReturn(res) {
    const schema = Joi.object({
        customerId: Joi.objectId().required(),
        movieId: Joi.objectId().required(),
    });

    return schema.validate(res);
};

module.exports = router;