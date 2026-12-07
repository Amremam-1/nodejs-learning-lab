const express = require("express");
const router = express.Router();
const { Rental, validateRental } = require("../models/rental");
const { Movie } = require("../models/movie");
const Fawn = require("fawn");
const { Customer } = require("../models/customer");
const mongoose = require("mongoose");
const auth = require("../middleWare/auth");
const asyncMiddleWare = require("../middleWare/async");

// this old way to use make transactions
// Fawn.init(mongoose);

//get all Rentals

router.get(
  "/",
  asyncMiddleWare(async (req, res) => {
    const rentals = await Rental.find().sort("-dateOut");

    res.send(rentals);
  }),
);

// post new rentals

router.post(
  "/",
  auth,
  asyncMiddleWare(async (req, res) => {
    // valid for the req first before save in db
    const result = validateRental(req.body);

    if (!result.success) {
      return res.status(400).send(result.error.issues[0].message);
    }

    // i will make sure all validtion right like customer and movie is exict
    const customer = await Customer.findById(req.body.customerId);
    if (!customer) return res.status(400).send("inValid customer.");

    const movie = await Movie.findById(req.body.movieId);
    if (!movie) return res.status(400).send("inValid movie.");

    if (movie.numberInStock === 0)
      return res.status(400).send("movie is not in stock ");

    const rental = new Rental({
      customer: {
        _id: customer._id,
        name: customer.name,
        phone: customer.phone,
        isGold: customer.isGold,
      },
      movie: {
        _id: movie._id,
        title: movie.title,
        dailyRentalRate: movie.dailyRentalRate,
      },
    });

    try {
      await mongoose.connection.transaction(async (session) => {
        // 1. Update movie stock
        const result = await Movie.updateOne(
          {
            _id: movie._id,
            numberInStock: { $gt: 0 },
          },
          {
            $inc: { numberInStock: -1 },
          },
          { session },
        );

        // 2. Check if movie stock was updated
        if (result.modifiedCount !== 1) {
          throw new Error("Movie is out of stock");
        }

        // 3. Save rental
        await rental.save({ session });
      });

      // 4. Send response after successful commit
      res.status(201).send(rental);
    } catch (error) {
      console.error("Transaction failed:", error);
      res.status(500).send("Transaction failed");
    }
  }),
);

module.exports = router;
