const express = require("express");
const router = express.Router();
const { Rental } = require("../models/rental");
const { Movie } = require("../models/movie");
const auth = require("../middleWare/auth");

const { z } = require("zod");
const mongoose = require("mongoose");
const validateRequest = require("../middleWare/validate");

router.post("/", [auth, validateRequest(validate)], async (req, res) => {
  // ==========================================
  // 1. Request Validation
  // ==========================================

  // Before Refactoring:
  // Validate each property manually inside the route handler.

  // if (!req.body.customerId)
  //   return res.status(400).send("customerId not provided");

  // if (!req.body.movieId)
  //   return res.status(400).send("movieId not provided");

  // Second Approach:
  // Use Zod to validate the request body.

  // const result = validate(req.body);

  // if (!result.success) {
  //   return res.status(400).send(result.error.issues[0].message);
  // }

  // After Refactoring:
  // Move the validation logic into reusable middleware.
  // validateRequest(validate) validates the request
  // before executing the route handler.

  // ==========================================
  // 2. Finding the Rental
  // ==========================================

  // Before Refactoring:
  // Query the database directly inside the route handler.

  // const rental = await Rental.findOne({
  //   "customer._id": req.body.customerId,
  //   "movie._id": req.body.movieId,
  // });

  // After Refactoring:
  // Move the query logic into a custom static method.
  // A static method belongs to the Model itself.
  // We can call it directly without creating an instance.
  // Inside the static method, "this" refers to the Model.

  const rental = await Rental.lookUp(req.body.customerId, req.body.movieId);

  // ==========================================
  // 3. Business Rules
  // ==========================================

  // Check whether the rental exists.
  if (!rental) return res.status(404).send("Rental is not found");

  // Prevent processing the same rental more than once.
  if (rental.dateReturned)
    return res.status(400).send("Rental already processed");

  // ==========================================
  // 4. Processing the Return
  // ==========================================

  // Set the return date and calculate the rental fee.
  // This logic operates on a specific rental document.
  // It can later be moved into an instance method.

  // rental.dateReturned = new Date();

  // rental.rentalFee =
  //   moment().diff(rental.dateOut, "days") * rental.movie.dailyRentalRate;

  rental.returnMovie();
  // Persist the updated rental document.
  await rental.save();

  // ==========================================
  // 5. Updating Movie Stock
  // ==========================================

  // Increment the available movie stock by one.
  // $inc performs an atomic increment operation.

  await Movie.updateOne(
    { _id: rental.movie._id },
    {
      $inc: { numberInStock: 1 },
    },
  );

  // ==========================================
  // 6. Sending the Response
  // ==========================================

  return res.send(rental);
});

module.exports = router;

// ==========================================
// Request Validation Schema
// ==========================================

function validate(rental) {
  // Reusable validation rule for MongoDB ObjectIds.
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
