const mongoose = require("mongoose");
const { z } = require("zod");

const { genreSchema } = require("./genre");

const movieSchema = mongoose.Schema({
  title: {
    type: String,
    minLenght: 3,
    maxLength: 255,
    trim: true,
  },
  genre: {
    type: genreSchema,
    required: true,
  },
  numberInStock: {
    type: Number,
    min: 0,
    maxLength: 255,
  },
  dailyRentalRate: {
    type: Number,
    min: 0,
    maxLength: 255,
  },
});

const Movie = mongoose.model("movie", movieSchema);

function validateMovie(movie) {
  const schema = z.object({
    title: z.string().min(5).max(50),
    genreId: z.string().refine((id) => mongoose.Types.ObjectId.isValid(id)),
    numberInStock: z.number().min(0),
    dailyRentalRate: z.number().min(0),
  });

  return schema.safeParse(movie);
}

exports.Movie = Movie;
exports.validateMovie = validateMovie;
