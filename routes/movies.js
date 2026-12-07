const { Genre } = require("../models/genre");
const { Movie, validateMovie } = require("../models/movie");
const auth = require("../middleWare/auth");
const asyncMiddleWare = require("../middleWare/async");
const express = require("express");
const router = express.Router();

// Get All Movies
router.get(
  "/",
  asyncMiddleWare(async (req, res) => {
    const movies = await Movie.find().sort({ name: 1 });

    res.send(movies);
  }),
);

// get Movie with id
router.get(
  "/:id",
  asyncMiddleWare(async (req, res) => {
    const movie = await Movie.findById(req.params.id);

    if (!movie)
      return res.status(404).send("The Movie with given Id was not found");

    res.send(movie);
  }),
);

// Create Movie
router.post(
  "/",
  auth,
  asyncMiddleWare(async (req, res) => {
    const { error } = validateMovie(req.body);
    if (error) return res.status(400).send(error.issues[0].message);

    const genre = await Genre.findById(req.body.genreId);
    if (!genre) return res.status(400).send("Invalid Genre");

    const movie = new Movie({
      title: req.body.title,

      genre: {
        _id: genre._id,
        name: genre.name,
      },

      numberInStock: req.body.numberInStock,
      dailyRentalRate: req.body.dailyRentalRate,
    });

    await movie.save();

    res.status(201).send(movie);
  }),
);

module.exports = router;
