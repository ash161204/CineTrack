const auth = require('../middleware/auth');
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const dbDebugger = require("debug")("app:db");
const { Movie } = require("../models/movie");
const { Customer } = require("../models/customer");
const { Rental } = require("../models/rental");
const { validateRental: validate } = require("../models/rental");

router.get("/", auth , async (req, res) => {
  try {
    const rentals = await Rental.find().sort("-dateOut");
    res.send(rentals);
  } catch (err) {
    dbDebugger("Error", err.message);
  }
});

router.post("/", auth , async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  const customer = await Customer.findById(req.body.customerId);
  if (!customer) return res.status(400).send("Invalid customer.");

  const movie = await Movie.findById(req.body.movieId);
  if (!movie) return res.status(400).send("Movie does not exsist.");

  if (movie.numberInStock === 0)
    return res.status(400).send("Movie not in stock.");

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let rental = new Rental({
      customer: {
        _id: customer._id,
        name: customer.name,
        phone: customer.phone,
      },
      movie: {
        _id: movie._id,
        title: movie.title,
        dailyRentalRate: movie.dailyRentalRate,
      },
    });

    rental = await rental.save({ session });

    movie.numberInStock--;
    await movie.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.send(rental);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    res.status(500).send("Transaction failed");
  }
});

module.exports = router;