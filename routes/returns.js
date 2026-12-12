const express = require("express");
const router = express.Router();
const { Rental } = require("../models/rental");
const { Movie } = require("../models/movie");
const auth = require("../middleWare/auth");
const moment = require("moment");
const { z } = require("zod");
const mongoose = require("mongoose");
const validateRequest = require("../middleWare/validate");

router.post("/", [auth, validateRequest(validate)], async (req, res) => {
  // if (!req.body.customerId)
  //   return res.status(400).send("customerId not provided");
  // if (!req.body.movieId) return res.status(400).send("movieId not provided");

  // valid for the req first before save in db
  // const result = validate(req.body);

  // if (!result.success) {
  //   return res.status(400).send(result.error.issues[0].message);
  // }

  const rental = await Rental.findOne({
    "customer._id": req.body.customerId,
    "movie._id": req.body.movieId,
  });

  if (!rental) return res.status(404).send("Rental is not found");

  if (rental.dateReturned)
    return res.status(400).send("Rental already processed");

  rental.dateReturned = new Date();
  rental.rentalFee =
    moment().diff(rental.dateOut, "days") * rental.movie.dailyRentalRate;

  await rental.save();

  await Movie.updateOne(
    { _id: rental.movie._id },
    {
      $inc: { numberInStock: 1 },
    },
  );

  return res.status(200).send(rental);
});

module.exports = router;

function validate(rental) {
  const objectId = z
    .string()
    .min(1, "ObjectId is required")
    .refine(
      (id) => mongoose.Types.ObjectId.isValid(id),
      "Invalid MongoDB ObjectId",
    );

  const schema = z.object({
    customerId: objectId,
    movieId: objectId,
  });

  return schema.safeParse(rental);
}
