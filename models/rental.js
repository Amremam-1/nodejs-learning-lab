const mongoose = require("mongoose");
const { z } = require("zod");

const Rental = mongoose.model(
  "rental",
  new mongoose.Schema({
    // cutomer
    customer: {
      type: new mongoose.Schema({
        name: {
          type: String,
          minLength: 5,
          maxLength: 50,
          required: true,
        },
        isGold: {
          type: Boolean,
          default: false,
        },
        phone: {
          type: String,
          required: true,
        },
      }),

      required: true,
    },

    // movie
    movie: {
      type: new mongoose.Schema({
        title: {
          type: String,
          minLength: 5,
          maxLength: 255,
          trim: true,
          required: true,
        },

        dailyRentalRate: {
          type: Number,
          min: 0,
          max: 255,
          required: true,
        },
      }),

      required: true,
    },

    dateOut: {
      type: Date,
      required: true,
      default: Date.now,
    },
    dateReturned: {
      type: Date,
    },
    rentalFree: {
      type: Number,
      min: 0,
    },
  }),
);

function validateRental(rental) {
  const objectId = z
    .string()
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

exports.Rental = Rental;
exports.validateRental = validateRental;
