const mongoose = require("mongoose");
const { z } = require("zod");
const moment = require("moment");

const rentalSchema = new mongoose.Schema({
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
  rentalFee: {
    type: Number,
    min: 0,
  },
});

// ==========================================
// Static Methods
// ==========================================

// Encapsulate the rental lookup query inside the Model.
// This method can be reused in different route handlers.
//
// Static methods belong to the Model itself.
// Here, "this" refers to the Rental Model.
rentalSchema.statics.lookUp = function (customerId, movieId) {
  return this.findOne({
    "customer._id": customerId,
    "movie._id": movieId,
  });
};

// ==========================================
// Instance Methods
// ==========================================

// Encapsulate the rental return business logic.
//
// Instance methods operate on a specific document.
// Here, "this" refers to the current rental document.
//
// This method updates the document in memory.
// It does not save the changes to the database.
rentalSchema.methods.returnMovie = function () {
  this.dateReturned = new Date();

  this.rentalFee =
    moment().diff(this.dateOut, "days") * this.movie.dailyRentalRate;
};

const Rental = mongoose.model("rental", rentalSchema);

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
